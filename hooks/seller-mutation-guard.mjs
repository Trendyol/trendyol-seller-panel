#!/usr/bin/env node

import { createHash, randomUUID } from "node:crypto";
import { chmod, lstat, mkdir, open, readFile, rename, rm, stat, unlink, writeFile } from "node:fs/promises";
import { isAbsolute, dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import {
    bareSellerToolName,
    isPotentialSellerMutationSubmitTool,
    isReleaseSellerMutationPublicTool,
    materializeSellerMutationAdmission,
    routeForSellerMutationTool,
} from "../scripts/mutation-guard-lib.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const contract = JSON.parse(await readFile(resolve(root, "config/seller-mutation-contract.json"), "utf8"));
const STATE_VERSION = 3;
const MAX_ACTIONS = 256;
const MAX_TOOLS = 4096;
const MAX_HOOK_INPUT_BYTES = 4 * 1024 * 1024;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
const LOCK_STALE_MS = 30_000;
const CAPABILITY_MAX_AGE_MS = 10 * 60_000;
// The gateway keeps these helpers out of the capability `tools` list (they are bootstrap exceptions).
const BOOTSTRAP_TOOLS = new Set(["getServerCapabilities", "getSessionInfo"]);

let raw = "";
let rawBytes = 0;
let inputTooLarge = false;
// Cursor runs this hook for every MCP server. An oversized event is only scanned for unescaped
// `mcp_server_name` keys so another server's large call is not blocked; any Seller key still rejects.
const SERVER_NAME_KEY = /"mcp_server_name"\s*:\s*"([^"\\]*)"/g;
let otherServerSeen = false;
let sellerServerSeen = false;
let scanTail = "";
function scanServerNames(text) {
    for (const match of text.matchAll(SERVER_NAME_KEY)) {
        if (match[1] === "trendyol-seller") sellerServerSeen = true;
        else otherServerSeen = true;
    }
    scanTail = text.slice(-256);
}
process.stdin.setEncoding("utf8");
for await (const chunk of process.stdin) {
    rawBytes += Buffer.byteLength(chunk, "utf8");
    if (!inputTooLarge && rawBytes > MAX_HOOK_INPUT_BYTES) {
        inputTooLarge = true;
        scanServerNames(raw);
        raw = "";
    }
    if (inputTooLarge) scanServerNames(scanTail + chunk);
    else raw += chunk;
}
if (inputTooLarge) {
    if (otherServerSeen && !sellerServerSeen) {
        process.stdout.write(JSON.stringify({ permission: "allow" }));
        process.exit(0);
    }
    // Both shipped hook manifests fail closed on a nonzero command exit. Never
    // parse, retain, or echo an oversized event because it may contain seller data.
    process.stderr.write("Seller mutation guard rejected an oversized hook event.\n");
    process.exit(2);
}

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJson(value) {
    if (typeof value !== "string" || value.length > MAX_RESPONSE_BYTES) return value;
    try {
        return JSON.parse(value);
    } catch {
        return value;
    }
}

function eventName(payload) {
    return payload?.hook_event_name ?? payload?.hookEventName ?? "";
}

function cursorStyle(payload) {
    const event = eventName(payload);
    return event === "beforeMCPExecution" || event === "afterMCPExecution"
        || typeof payload?.cursor_version === "string"
        || typeof payload?.mcp_server_name === "string";
}

function isPostSuccess(payload) {
    const event = eventName(payload);
    return event === "PostToolUse" || event === "afterMCPExecution";
}

function isPostFailure(payload) {
    return eventName(payload) === "PostToolUseFailure";
}

function isSessionEnd(payload) {
    return eventName(payload) === "SessionEnd" || eventName(payload) === "sessionEnd";
}

function toolName(payload) {
    return payload?.tool_name ?? payload?.toolName ?? payload?.name
        ?? payload?.tool?.name ?? payload?.params?.name ?? "";
}

function isSellerEvent(payload) {
    if (!cursorStyle(payload)) {
        return /^mcp__plugin_trendyol-seller-plugin_trendyol-seller__[A-Za-z][A-Za-z0-9._-]{2,127}$/.test(toolName(payload));
    }
    return payload?.mcp_server_name === "trendyol-seller";
}

function stateReference(payload) {
    if (typeof payload?.scratchpad_dir === "string" && payload.scratchpad_dir && isAbsolute(payload.scratchpad_dir)) {
        const directory = join(payload.scratchpad_dir, ".trendyol-seller-mutation");
        return {
            directory,
            file: join(directory, "mutation-session.json"),
            lock: join(directory, "mutation-session.lock"),
        };
    }
    const identity = payload?.session_id ?? payload?.conversation_id;
    if (typeof identity !== "string" || identity.length < 8 || identity.length > 512) return null;
    const configuredRoot = process.env.TRENDYOL_SELLER_MUTATION_STATE_DIR;
    const stateRoot = typeof configuredRoot === "string" && configuredRoot && isAbsolute(configuredRoot)
        ? configuredRoot
        : join(tmpdir(), "trendyol-seller-plugin");
    const host = cursorStyle(payload) ? "cursor" : "claude";
    const key = createHash("sha256").update(`${host}\0${identity}`).digest("hex");
    const directory = join(stateRoot, key);
    return {
        directory,
        file: join(directory, "mutation-session.json"),
        lock: join(directory, "mutation-session.lock"),
    };
}

async function ensureStateDirectory(reference) {
    await mkdir(reference.directory, { recursive: true, mode: 0o700 });
    const directoryStat = await lstat(reference.directory);
    if (!directoryStat.isDirectory() || directoryStat.isSymbolicLink()) {
        throw new Error("unsafe state directory");
    }
    await chmod(reference.directory, 0o700);
}

async function acquireLock(reference) {
    await ensureStateDirectory(reference);
    try {
        return await open(reference.lock, "wx", 0o600);
    } catch (error) {
        if (error?.code !== "EEXIST") throw error;
        const lockStat = await stat(reference.lock);
        if (Date.now() - lockStat.mtimeMs <= LOCK_STALE_MS) throw new Error("state lock is busy");
        await unlink(reference.lock);
        return open(reference.lock, "wx", 0o600);
    }
}

async function withStateLock(reference, callback) {
    const handle = await acquireLock(reference);
    try {
        return await callback();
    } finally {
        await handle.close().catch(() => {});
        await unlink(reference.lock).catch(() => {});
    }
}

function emptyState() {
    return {
        version: STATE_VERSION,
        capabilityStatus: "unobserved",
        capabilityCapturedAt: null,
        capabilities: null,
        discoveredTools: [],
    };
}

async function readState(reference) {
    try {
        const value = JSON.parse(await readFile(reference.file, "utf8"));
        if (!isRecord(value) || value.version !== STATE_VERSION) return emptyState();
        return {
            version: STATE_VERSION,
            capabilityStatus: ["valid", "read-only", "invalid"].includes(value.capabilityStatus)
                ? value.capabilityStatus : "unobserved",
            capabilityCapturedAt: typeof value.capabilityCapturedAt === "string" ? value.capabilityCapturedAt : null,
            capabilities: isRecord(value.capabilities) ? value.capabilities : null,
            discoveredTools: Array.isArray(value.discoveredTools) ? value.discoveredTools : [],
        };
    } catch (error) {
        if (error?.code === "ENOENT" || error instanceof SyntaxError) return emptyState();
        throw error;
    }
}

async function writeState(reference, state) {
    await ensureStateDirectory(reference);
    const temporary = join(reference.directory, `.mutation-session-${randomUUID()}.tmp`);
    const serialized = `${JSON.stringify({ ...state, version: STATE_VERSION, updatedAt: new Date().toISOString() })}\n`;
    await writeFile(temporary, serialized, { flag: "wx", mode: 0o600 });
    try {
        await rename(temporary, reference.file);
        await chmod(reference.file, 0o600);
    } catch (error) {
        await unlink(temporary).catch(() => {});
        throw error;
    }
}

function responseEnvelope(payload) {
    return parseJson(cursorStyle(payload) ? payload?.result_json : payload?.tool_response);
}

function responseFailed(value) {
    return value?.isError === true || value?.is_error === true
        || value?.result?.isError === true || value?.result?.is_error === true;
}

function structuredResult(value) {
    let parsed = parseJson(value);
    // Some hosts pass an MCP tool response as the bare content-block array.
    if (Array.isArray(parsed)) parsed = { content: parsed };
    if (!isRecord(parsed)) return null;
    for (const candidate of [parsed.structuredContent, parsed.structured_content,
        parsed.result?.structuredContent, parsed.result?.structured_content,
        parsed.output?.structuredContent, parsed.output?.structured_content]) {
        const materialized = parseJson(candidate);
        if (isRecord(materialized)) return materialized;
    }
    const content = Array.isArray(parsed.content) ? parsed.content : [];
    for (const block of content) {
        const materialized = parseJson(block?.text);
        if (isRecord(materialized)) return materialized;
    }
    return parsed;
}

function admissionFor(state) {
    if (state?.capabilityStatus !== "valid" || !capabilityStateIsFresh(state)) {
        return { valid: false, errors: ["A fresh valid Seller capability is required."], actions: [] };
    }
    return materializeSellerMutationAdmission(state?.capabilities, state?.discoveredTools);
}

function capabilityStateIsFresh(state) {
    const capturedAt = Date.parse(state?.capabilityCapturedAt);
    return Number.isFinite(capturedAt) && capturedAt <= Date.now()
        && Date.now() - capturedAt <= CAPABILITY_MAX_AGE_MS;
}

function capabilityState(capabilities) {
    const sourceTools = capabilities?.tools;
    const tools = Array.isArray(sourceTools) ? sourceTools.filter(name => typeof name === "string") : [];
    const mutation = capabilities?.mutation;
    const actionCatalogIsExplicit = Array.isArray(mutation?.actions);
    const actions = actionCatalogIsExplicit ? mutation.actions : [];
    const capturedAt = new Date().toISOString();
    const base = {
        ...emptyState(),
        capabilityStatus: "invalid",
        capabilityCapturedAt: capturedAt,
        discoveredTools: tools,
    };
    if (!Array.isArray(sourceTools) || tools.length !== sourceTools.length
        || tools.length > MAX_TOOLS || new Set(tools).size !== tools.length
        || actions.length > MAX_ACTIONS) return base;
    const snapshot = {
        access: { hasMutationTools: capabilities?.access?.hasMutationTools === true },
        mutation: {
            protocol: mutation?.protocol,
            enabled: mutation?.enabled,
            executionReady: mutation?.executionReady,
            actions,
        },
    };
    const admission = materializeSellerMutationAdmission(snapshot, tools);
    if (admission.valid) {
        return {
            ...base,
            capabilityStatus: "valid",
            capabilities: snapshot,
        };
    }
    const explicitlyReadOnly = isRecord(mutation)
        && mutation.protocol === "seller.mutation"
        && mutation.enabled === false
        && mutation.executionReady === false
        && capabilities?.access?.hasMutationTools === false
        && actionCatalogIsExplicit
        && actions.length === 0;
    return explicitlyReadOnly ? { ...base, capabilityStatus: "read-only", capabilities: snapshot } : base;
}

let decided = false;

function allowCursorPreEvent(payload) {
    // Cursor treats empty output from a failClosed permission hook as a failure and blocks the call.
    if (decided || !cursorStyle(payload) || isPostSuccess(payload) || isPostFailure(payload) || isSessionEnd(payload)) return;
    process.stdout.write(JSON.stringify({ permission: "allow" }));
}

function deny(reason, cursor) {
    decided = true;
    if (cursor) {
        process.stdout.write(JSON.stringify({ permission: "deny", user_message: reason, agent_message: reason }));
    } else {
        process.stdout.write(JSON.stringify({
            hookSpecificOutput: {
                hookEventName: "PreToolUse",
                permissionDecision: "deny",
                permissionDecisionReason: reason,
            },
        }));
    }
}

function block(reason, payload) {
    deny(`Seller mutation blocked: ${reason} Rediscover the live seller.mutation capability and call only the action's exact public tool. `
        + "The server must prepare the preview, use elicitation or a signed same-tool chat continuation for declared-mode confirmation, and keep private prepare/submit details hidden. "
        + "Do not retry a mutation whose outcome may be uncertain.", cursorStyle(payload));
}

async function capturePostEvent(payload, reference) {
    if (!reference) return;
    const name = toolName(payload);
    const bare = bareSellerToolName(name);
    const envelope = responseEnvelope(payload);
    const failed = isPostFailure(payload) || responseFailed(envelope);
    await withStateLock(reference, async () => {
        let state = await readState(reference);
        if (bare === "getServerCapabilities") {
            state = failed ? emptyState() : capabilityState(structuredResult(envelope));
            await writeState(reference, state);
        }
    });
}

async function guardPreEvent(payload, reference) {
    const name = toolName(payload);
    const bare = bareSellerToolName(name);
    if (BOOTSTRAP_TOOLS.has(bare)) return;
    if (!reference) {
        block("No stable host session identity and live capability are available for this Seller tool call.", payload);
        return;
    }
    await withStateLock(reference, async () => {
        const state = await readState(reference);
        if (!capabilityStateIsFresh(state) || state.capabilityStatus === "unobserved" || state.capabilityStatus === "invalid") {
            block("A fresh valid Seller capability must be discovered before this tool can run.", payload);
            return;
        }
        const admission = admissionFor(state);
        const publicRoute = routeForSellerMutationTool(admission, name);
        const discovered = state.discoveredTools.map(bareSellerToolName).includes(bare);

        if (!discovered) {
            block("The requested Seller tool is not present in the fresh discovered catalog.", payload);
            return;
        }

        // The public action tool carries initial business input and, only for a
        // gateway-issued chat continuation, its signed confirmationResponse.
        // The federation owns preview, confirmation binding and private provider
        // prepare/submit calls; this hook admits only the exact live public route.
        if (publicRoute) return;

        // Public release actions fail closed unless the fresh capability admitted
        // the exact descriptor. Provider-private and removed write names are always denied.
        if (isReleaseSellerMutationPublicTool(name, contract)) {
            block("No matching live capability admission exists for this exact public action tool.", payload);
        } else if (isPotentialSellerMutationSubmitTool(name)) {
            block("Provider-private and legacy submit tools cannot be called by the model.", payload);
        }
    });
}

let payload = null;
try {
    payload = JSON.parse(raw || "{}");
    const reference = stateReference(payload);
    if (isSessionEnd(payload)) {
        if (reference) await rm(reference.directory, { recursive: true, force: true });
        process.exit(0);
    }
    if (cursorStyle(payload) && payload?.mcp_server_name !== "trendyol-seller") {
        if (!payload?.mcp_server_name && !BOOTSTRAP_TOOLS.has(bareSellerToolName(toolName(payload)))) {
            block("The Cursor MCP server identity is missing for this Seller tool call.", payload);
        }
        allowCursorPreEvent(payload);
        process.exit(0);
    }
    if (!isSellerEvent(payload)) process.exit(0);
    if (isPostSuccess(payload) || isPostFailure(payload)) await capturePostEvent(payload, reference);
    else {
        await guardPreEvent(payload, reference);
        allowCursorPreEvent(payload);
    }
} catch {
    // Never echo exception text: hook inputs, results, and environment material may contain seller data.
    if (isPostSuccess(payload) || isPostFailure(payload)) process.exit(0);
    deny("Seller mutation blocked because the guard could not validate live admission and confirmation context.", cursorStyle(payload));
}
