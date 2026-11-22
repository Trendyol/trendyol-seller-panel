function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

const CLAUDE_PLUGIN_SELLER_PREFIX = "mcp__plugin_trendyol-seller-plugin_trendyol-seller__";
const CLAUDE_CONNECTOR_PREFIX = "mcp__claude_ai_";
const SELLER_TOOL_NAME = /^[A-Za-z][A-Za-z0-9._-]{2,127}$/;

/**
 * Bare tool name when a claude.ai connector tool (`mcp__claude_ai_<Connector>__<tool>`) belongs to
 * a Seller connector, else null. Trendyol names match regardless of case; arbitrary names must
 * be explicitly configured by the operator. Developer/Integration connectors stay excluded.
 */
export function claudeSellerConnectorToolName(toolName) {
    const value = String(toolName ?? "");
    if (!value.startsWith(CLAUDE_CONNECTOR_PREFIX)) return null;
    const rest = value.slice(CLAUDE_CONNECTOR_PREFIX.length);
    const cut = rest.indexOf("__");
    if (cut < 1) return null;
    const connector = rest.slice(0, cut);
    const tool = rest.slice(cut + 2);
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(connector)) return null;
    if (/develop|integration/i.test(connector)) return null;
    const configured = (process.env.TRENDYOL_SELLER_CONNECTOR_NAMES ?? "").split(",")
        .map(name => name.trim()).filter(Boolean);
    if (configured.length > 100 || configured.some(name => !/^[A-Za-z0-9_-]{1,128}$/.test(name))) {
        throw new Error("Invalid TRENDYOL_SELLER_CONNECTOR_NAMES configuration.");
    }
    if (!/trendyol/i.test(connector) && !configured.includes(connector)) return null;
    return SELLER_TOOL_NAME.test(tool) ? tool : null;
}

/** True for a Seller tool call in Claude Code/Cowork: the plugin's own server or a Trendyol Seller connector. */
export function isClaudeSellerToolName(toolName) {
    const value = String(toolName ?? "");
    if (value.startsWith(CLAUDE_PLUGIN_SELLER_PREFIX)) {
        return SELLER_TOOL_NAME.test(value.slice(CLAUDE_PLUGIN_SELLER_PREFIX.length));
    }
    return claudeSellerConnectorToolName(value) !== null;
}

export function bareSellerToolName(toolName) {
    const value = String(toolName ?? "");
    const connectorTool = claudeSellerConnectorToolName(value);
    if (connectorTool !== null) return connectorTool;
    // Keep the MCP-legal '.', '_' and '-' characters inside the exact tool name.
    // Strip only the namespaces emitted by the Seller plugin hosts; splitting on
    // punctuation would silently turn an admitted name into a different route.
    for (const prefix of [
        CLAUDE_PLUGIN_SELLER_PREFIX,
        "mcp__trendyol-seller__",
        "mcp__trendyol_seller__",
        "trendyol-seller.",
        "trendyol-seller/",
    ]) {
        if (value.startsWith(prefix)) return value.slice(prefix.length);
    }
    return value;
}

function toolDescriptorName(value) {
    return isRecord(value) && typeof value.name === "string" ? value.name : "";
}

function actionTools(action) {
    return { publicTool: toolDescriptorName(action?.tool) };
}

const SELLER_MUTATION_CONFIRMATION_MODES = new Set(["EXPLICIT", "TYPED_PHRASE"]);
const SELLER_MUTATION_COMPLETION_MODES = new Set(["SYNCHRONOUS", "ASYNCHRONOUS"]);
const SELLER_MUTATION_SCHEMA_TYPES = new Set([
    "object", "array", "string", "number", "integer", "boolean", "null",
]);
const SELLER_MUTATION_SCHEMA_KEYWORDS = new Set([
    "$schema", "type", "const", "enum", "oneOf", "anyOf",
    "properties", "required", "additionalProperties", "items",
    "minItems", "maxItems", "minLength", "maxLength",
    "format", "minimum", "maximum", "exclusiveMinimum",
    "exclusiveMaximum", "multipleOf",
]);
const SELLER_MUTATION_SCHEMA_FORMATS = new Set(["date", "time", "date-time", "uuid"]);
const SELLER_MUTATION_SCHEMA_DIALECT = "https://json-schema.org/draft/2020-12/schema";
const SELLER_MUTATION_SCHEMA_LIMITS = Object.freeze({
    bytes: 256_000,
    depth: 32,
    nodes: 2_048,
    properties: 1_024,
    branches: 8,
    enumValues: 1_000,
    collectionBound: 1_000,
    validationWork: 20_000,
});

const PUBLIC_CREDENTIAL_VALUE_PATTERN = /(?:-----BEGIN [A-Z0-9 ]{0,40}PRIVATE KEY(?: BLOCK)?-----|\bbearer\s+[a-z0-9._~+/=-]{8,}|\b(?:access[\s._-]*(?:token|key)|refresh[\s._-]*token|client[\s._-]*secret|private[\s._-]*key|x[\s._-]*api[\s._-]*key|api[\s._-]*key|authorization|auth|jwt|session[\s._-]*cookie|cookie)\s*[:=]\s*\S+|\beyJ[a-z0-9_-]{8,}\.[a-z0-9_-]{8,}\.[a-z0-9_-]{8,})/i;

function hasExactKeys(value, expected) {
    if (!isRecord(value)) return false;
    const keys = Object.keys(value);
    return keys.length === expected.length && expected.every((key) => Object.hasOwn(value, key));
}

function hasExactStringMembers(value, expected) {
    return Array.isArray(value) && value.length === expected.length
        && value.every((entry) => typeof entry === "string")
        && new Set(value).size === value.length
        && expected.every((entry) => value.includes(entry));
}

function isCredentialLikeSchemaProperty(name) {
    const tokens = name.replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const compact = tokens.join("");
    if (tokens.some((token) => [
        "authorization", "authentication", "auth", "credential", "credentials",
        "password", "passwd", "passphrase", "secret", "token", "bearer", "cookie", "jwt",
    ].includes(token))) return true;
    return [
        "accesstoken", "refreshtoken", "clientsecret", "apikey", "xapikey", "privatekey",
        "accesskey", "authorizationheader", "sessioncookie", "idempotencykey", "internalidempotencykey",
    ].some((marker) => compact.includes(marker));
}

function isBoundedSchemaScalar(value) {
    if (value === null || typeof value === "boolean") return true;
    if (typeof value === "number") return Number.isFinite(value);
    return typeof value === "string"
        && Array.from(value).length <= SELLER_MUTATION_SCHEMA_LIMITS.collectionBound;
}

function hasFiniteChoice(schema) {
    return Object.hasOwn(schema, "const") || (Array.isArray(schema.enum) && schema.enum.length > 0);
}

function validIntegerKeyword(schema, keyword) {
    return !Object.hasOwn(schema, keyword)
        || (Number.isInteger(schema[keyword]) && schema[keyword] >= 0);
}

function validNumberKeyword(schema, keyword, positive = false) {
    if (!Object.hasOwn(schema, keyword)) return true;
    return typeof schema[keyword] === "number" && Number.isFinite(schema[keyword])
        && (!positive || schema[keyword] > 0);
}

function validateSdkPortableSchemaNode(schema, inherited, depth, budget, workMultiplier) {
    if (!isRecord(schema) || depth > SELLER_MUTATION_SCHEMA_LIMITS.depth) return false;
    budget.nodes += 1;
    budget.validationWork += workMultiplier;
    if (budget.nodes > SELLER_MUTATION_SCHEMA_LIMITS.nodes
        || !Number.isSafeInteger(budget.validationWork)
        || budget.validationWork > SELLER_MUTATION_SCHEMA_LIMITS.validationWork) return false;
    if (Object.keys(schema).some((keyword) => !SELLER_MUTATION_SCHEMA_KEYWORDS.has(keyword))) return false;
    if (Object.hasOwn(schema, "$schema")
        && (depth !== 0 || schema.$schema !== SELLER_MUTATION_SCHEMA_DIALECT)) return false;
    if (Object.hasOwn(schema, "format")
        && (typeof schema.format !== "string" || !SELLER_MUTATION_SCHEMA_FORMATS.has(schema.format))) return false;
    if (Object.hasOwn(schema, "type")
        && (typeof schema.type !== "string" || !SELLER_MUTATION_SCHEMA_TYPES.has(schema.type))) return false;
    if (Object.hasOwn(schema, "const") && !isBoundedSchemaScalar(schema.const)) return false;

    if (Object.hasOwn(schema, "enum")) {
        if (!Array.isArray(schema.enum) || schema.enum.length === 0
            || schema.enum.some((entry) => !isBoundedSchemaScalar(entry))) return false;
        const unique = new Set(schema.enum.map((entry) => `${typeof entry}:${String(entry)}`));
        if (unique.size !== schema.enum.length) return false;
        budget.enumValues += schema.enum.length;
        const enumWork = workMultiplier * schema.enum.length;
        if (budget.enumValues > SELLER_MUTATION_SCHEMA_LIMITS.enumValues
            || !Number.isSafeInteger(enumWork)
            || budget.validationWork + enumWork > SELLER_MUTATION_SCHEMA_LIMITS.validationWork) return false;
        budget.validationWork += enumWork;
    }

    if (Object.hasOwn(schema, "required")) {
        if (!Array.isArray(schema.required)
            || schema.required.length > SELLER_MUTATION_SCHEMA_LIMITS.properties
            || schema.required.some((entry) => typeof entry !== "string")
            || new Set(schema.required).size !== schema.required.length) return false;
        const requiredWork = workMultiplier * schema.required.length;
        if (!Number.isSafeInteger(requiredWork)
            || budget.validationWork + requiredWork > SELLER_MUTATION_SCHEMA_LIMITS.validationWork) return false;
        budget.validationWork += requiredWork;
    }

    if (!["minItems", "maxItems", "minLength", "maxLength"].every((keyword) => validIntegerKeyword(schema, keyword))) return false;
    if (!["minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum"]
        .every((keyword) => validNumberKeyword(schema, keyword))) return false;
    if (!validNumberKeyword(schema, "multipleOf", true)) return false;
    if (Object.hasOwn(schema, "maxItems")
        && schema.maxItems > SELLER_MUTATION_SCHEMA_LIMITS.collectionBound) return false;
    if (Object.hasOwn(schema, "additionalProperties") && schema.additionalProperties !== false) return false;

    const declaredType = typeof schema.type === "string" ? schema.type : undefined;
    const effectiveType = declaredType ?? inherited.type;
    if (declaredType === "object" && schema.additionalProperties !== false) return false;
    const applicableArrayBounds = [
        ...(effectiveType === "array" && inherited.type === "array" && inherited.maxItems !== undefined
            ? [inherited.maxItems] : []),
        ...(effectiveType === "array" && typeof schema.maxItems === "number" ? [schema.maxItems] : []),
    ];
    const effectiveMaxItems = applicableArrayBounds.length > 0 ? Math.min(...applicableArrayBounds) : undefined;

    const presentBranches = ["oneOf", "anyOf"].filter((keyword) => Object.hasOwn(schema, keyword));
    for (const keyword of presentBranches) {
        const branches = schema[keyword];
        if (!Array.isArray(branches) || branches.length === 0) return false;
        budget.branches += branches.length;
        if (budget.branches > SELLER_MUTATION_SCHEMA_LIMITS.branches) return false;
        for (const branch of branches) {
            if (!validateSdkPortableSchemaNode(branch, {
                ...(effectiveType === undefined ? {} : { type: effectiveType }),
                ...(effectiveMaxItems === undefined ? {} : { maxItems: effectiveMaxItems }),
            }, depth + 1, budget, workMultiplier)) return false;
        }
    }

    const finite = hasFiniteChoice(schema);
    if (declaredType === undefined && inherited.type === undefined && !finite && presentBranches.length === 0) return false;

    if (Object.hasOwn(schema, "properties")) {
        if (!isRecord(schema.properties)) return false;
        const entries = Object.entries(schema.properties);
        budget.properties += entries.length;
        if (budget.properties > SELLER_MUTATION_SCHEMA_LIMITS.properties) return false;
        for (const [name, property] of entries) {
            if (isCredentialLikeSchemaProperty(name) || PUBLIC_CREDENTIAL_VALUE_PATTERN.test(name)
                || !validateSdkPortableSchemaNode(property, {}, depth + 1, budget, workMultiplier)) return false;
        }
    }

    if (declaredType === "array" && !finite) {
        if (!Number.isInteger(schema.maxItems) || schema.maxItems < 0
            || schema.maxItems > SELLER_MUTATION_SCHEMA_LIMITS.collectionBound
            || !Object.hasOwn(schema, "items")) return false;
    }
    if (Object.hasOwn(schema, "items")) {
        const itemMultiplier = workMultiplier * (effectiveType === "array" ? (effectiveMaxItems ?? 1) : 1);
        if (!Number.isSafeInteger(itemMultiplier)
            || itemMultiplier > SELLER_MUTATION_SCHEMA_LIMITS.validationWork
            || !validateSdkPortableSchemaNode(schema.items, {}, depth + 1, budget, itemMultiplier)) return false;
    }
    if (declaredType === "string" && !finite
        && (!Number.isInteger(schema.maxLength) || schema.maxLength <= 0
            || schema.maxLength > SELLER_MUTATION_SCHEMA_LIMITS.collectionBound)) return false;
    if ((declaredType === "number" || declaredType === "integer") && !finite) {
        const hasMinimum = typeof schema.minimum === "number" || typeof schema.exclusiveMinimum === "number";
        const hasMaximum = typeof schema.maximum === "number" || typeof schema.exclusiveMaximum === "number";
        if (!hasMinimum || !hasMaximum) return false;
    }
    return true;
}

function businessSchemaFromPublicInput(schema, rootInstanceIsObject = true) {
    const business = { ...schema };
    const objectApplicable = rootInstanceIsObject && (schema.type === undefined || schema.type === "object");
    if (objectApplicable && schema.additionalProperties === false && isRecord(schema.properties)) {
        const { confirmationResponse: _confirmationResponse, ...properties } = schema.properties;
        if (Object.keys(properties).length === 0) delete business.properties;
        else business.properties = properties;
    }
    for (const keyword of ["oneOf", "anyOf"]) {
        if (!Array.isArray(schema[keyword])) continue;
        business[keyword] = schema[keyword].map((branch) => businessSchemaFromPublicInput(branch, objectApplicable));
    }
    return business;
}

function isSdkPortableBusinessSchema(schema) {
    let serialized;
    try {
        serialized = JSON.stringify(schema);
    } catch {
        return false;
    }
    if (typeof serialized !== "string"
        || Buffer.byteLength(serialized, "utf8") > SELLER_MUTATION_SCHEMA_LIMITS.bytes
        || schema.$schema !== SELLER_MUTATION_SCHEMA_DIALECT) return false;
    return validateSdkPortableSchemaNode(schema, {}, 0, {
        nodes: 0, properties: 0, branches: 0, enumValues: 0, validationWork: 0,
    }, 1);
}

function isCanonicalCompletion(completion) {
    if (!isRecord(completion) || !SELLER_MUTATION_COMPLETION_MODES.has(completion.mode)) return false;
    if (completion.mode === "SYNCHRONOUS") return hasExactKeys(completion, ["mode"]);
    return hasExactKeys(completion, ["mode", "trackingProfileId"])
        && typeof completion.trackingProfileId === "string"
        && completion.trackingProfileId === completion.trackingProfileId.trim()
        && Array.from(completion.trackingProfileId).length >= 1
        && Array.from(completion.trackingProfileId).length <= 160;
}

function isCanonicalConfirmationScalar(schema, expected) {
    return hasExactKeys(schema, Object.keys(expected))
        && Object.entries(expected).every(([key, value]) => schema[key] === value);
}

function isCanonicalConfirmationBranch(branch, decision, confirmationMode) {
    if (!hasExactKeys(branch, ["type", "additionalProperties", "required", "properties"])
        || branch.type !== "object" || branch.additionalProperties !== false || !isRecord(branch.properties)) return false;

    const typedConfirmation = decision === "CONFIRM" && confirmationMode === "TYPED_PHRASE";
    const propertyNames = typedConfirmation
        ? ["decision", "requestState", "typedText"]
        : ["decision", "requestState"];
    if (!hasExactKeys(branch.properties, propertyNames)
        || !hasExactStringMembers(branch.required, propertyNames)
        || !isCanonicalConfirmationScalar(branch.properties.decision, { const: decision, type: "string" })
        || !isCanonicalConfirmationScalar(branch.properties.requestState, {
            type: "string", minLength: 1, maxLength: 8192,
        })) return false;

    return !typedConfirmation || isCanonicalConfirmationScalar(branch.properties.typedText, {
        type: "string", minLength: 1, maxLength: 256,
    });
}

function isCanonicalPublicConfirmationResponse(schema, confirmationMode) {
    if (!isRecord(schema)) return false;
    // Description is presentation-only; admission depends on the continuation
    // structure, not the SDK's wording or whether that annotation is present.
    const { description, ...structure } = schema;
    if (!hasExactKeys(structure, ["oneOf"])
        || (Object.hasOwn(schema, "description") && typeof description !== "string")
        || !Array.isArray(schema.oneOf) || schema.oneOf.length !== 2) return false;

    const confirm = schema.oneOf.find((branch) => branch?.properties?.decision?.const === "CONFIRM");
    const decline = schema.oneOf.find((branch) => branch?.properties?.decision?.const === "DECLINE");
    return isCanonicalConfirmationBranch(confirm, "CONFIRM", confirmationMode)
        && isCanonicalConfirmationBranch(decline, "DECLINE", confirmationMode);
}

function hasWellFormedRootUnions(schema) {
    if (!isRecord(schema)) return false;
    for (const keyword of ["oneOf", "anyOf"]) {
        if (!Object.hasOwn(schema, keyword)) continue;
        const branches = schema[keyword];
        if (!Array.isArray(branches) || branches.length === 0 || branches.some((branch) => !isRecord(branch))) return false;
        if (branches.some((branch) => !hasWellFormedRootUnions(branch))) return false;
    }
    return true;
}

// Match seller-mcp-sdk 0.9.0 objectRoot(): one object-constraining union is
// sufficient even when another intersecting union also contains scalar paths.
function schemaForcesObjectRoot(schema) {
    if (!isRecord(schema)) return false;
    if (schema.type === "object") return true;

    for (const keyword of ["oneOf", "anyOf"]) {
        const branches = schema[keyword];
        if (Array.isArray(branches) && branches.length > 0 && branches.every(schemaForcesObjectRoot)) return true;
    }
    return false;
}

function isCanonicalRootObjectLayer(schema, confirmationMode) {
    if (schema.additionalProperties !== undefined && schema.additionalProperties !== false) return false;
    if (schema.type === "object" && schema.additionalProperties !== false) return false;
    if (Object.hasOwn(schema, "properties") && !isRecord(schema.properties)) return false;
    if (Object.hasOwn(schema, "required") && !Array.isArray(schema.required)) return false;

    const properties = isRecord(schema.properties) ? schema.properties : {};
    const required = Array.isArray(schema.required) ? schema.required : [];
    const seen = new Set();
    for (const name of required) {
        if (typeof name !== "string" || seen.has(name)) return false;
        if (schema.additionalProperties === false && !Object.hasOwn(properties, name)) return false;
        seen.add(name);
    }
    if (seen.has("confirmationResponse")) return false;

    const hasConfirmationResponse = Object.hasOwn(properties, "confirmationResponse");
    if (schema.additionalProperties !== false) return !hasConfirmationResponse;
    return hasConfirmationResponse
        && isCanonicalPublicConfirmationResponse(properties.confirmationResponse, confirmationMode);
}

// Mirror the SDK's root-object layer visitor. Type-less oneOf/anyOf branches
// inherit the fact that the root instance is an object; scalar branches stop.
function validateRootObjectLayers(schema, confirmationMode, rootInstanceIsObject = true) {
    const objectApplicable = rootInstanceIsObject && (schema.type === undefined || schema.type === "object");
    if (!objectApplicable) return true;
    if (!isCanonicalRootObjectLayer(schema, confirmationMode)) return false;

    for (const keyword of ["oneOf", "anyOf"]) {
        const branches = schema[keyword];
        if (!Array.isArray(branches)) continue;
        if (branches.some((branch) => !validateRootObjectLayers(branch, confirmationMode, objectApplicable))) return false;
    }
    return true;
}

function isCanonicalPublicInputSchema(schema, confirmationMode) {
    if (!isRecord(schema)
        || !hasWellFormedRootUnions(schema)
        || !schemaForcesObjectRoot(schema)
        || !validateRootObjectLayers(schema, confirmationMode)) return false;
    return isSdkPortableBusinessSchema(businessSchemaFromPublicInput(schema));
}

export function releaseOracleActions(contract) {
    return Array.isArray(contract?.releaseOracle?.actions) ? contract.releaseOracle.actions : [];
}

export function isReleaseSellerMutationPublicTool(toolName, contract) {
    const bare = bareSellerToolName(toolName);
    return releaseOracleActions(contract).some((action) => action.publicTool === bare);
}

const REMOVED_MUTATION_WRITE_TOOLS = new Set([
    "executeSellerAction",
    "priceUpdate",
    "stockUpdate",
    "productArchiveUpdate",
]);

// This is a deny-only classifier for provider-private and removed write entry points.
// It never admits or routes a mutation; live capability materialization is the only
// source of an allowed public action route.
export function isPotentialSellerMutationSubmitTool(toolName) {
    const bare = bareSellerToolName(toolName);
    return /^submitSeller[A-Z][A-Za-z0-9]{0,116}$/.test(bare)
        || REMOVED_MUTATION_WRITE_TOOLS.has(bare);
}

export function materializeSellerMutationAdmission(capabilities, discoveredToolNames) {
    const errors = [];
    if (!isRecord(capabilities)) return { valid: false, errors: ["Seller capabilities are unavailable."], actions: [] };
    if (Object.keys(capabilities).some((key) => /^mutation(?:V\d+|ContractVersion)$/.test(key))) {
        errors.push("Legacy mutation capability fields are not accepted.");
    }
    const mutation = capabilities.mutation;
    if (!isRecord(mutation) || mutation.protocol !== "seller.mutation") errors.push("The seller.mutation capability is unavailable.");
    if (mutation?.enabled !== true) errors.push("Seller mutation is not enabled.");
    if (mutation?.executionReady !== true) errors.push("Seller mutation execution is not ready.");
    if (capabilities.access?.hasMutationTools !== true) errors.push("This seller session has no mutation-tool access.");

    const discovered = new Set((Array.isArray(discoveredToolNames) ? discoveredToolNames : [])
        .map(bareSellerToolName).filter(Boolean));
    const sourceActions = Array.isArray(mutation?.actions) ? mutation.actions : [];
    if (sourceActions.length === 0) errors.push("No admitted Seller mutation actions are available.");
    const actions = [];
    const seenActions = new Set();
    const seenTools = new Set();
    for (const candidate of sourceActions) {
        const actionId = isRecord(candidate) && typeof candidate.actionId === "string" ? candidate.actionId : "";
        const definitionDigest = isRecord(candidate) && typeof candidate.definitionDigest === "string"
            ? candidate.definitionDigest : "";
        const { publicTool } = actionTools(candidate);
        const confirmationMode = candidate?.policy?.confirmation?.mode;
        const completionMode = candidate?.completion?.mode;
        if (!actionId || seenActions.has(actionId)) {
            errors.push("Mutation action identifiers must be non-empty and unique.");
            continue;
        }
        seenActions.add(actionId);
        if (candidate.protocol !== "seller.mutation"
            || !SELLER_MUTATION_CONFIRMATION_MODES.has(confirmationMode)
            || !isCanonicalPublicInputSchema(candidate.inputSchema, confirmationMode)) {
            errors.push(`Action ${actionId} has inconsistent protocol or public input schema.`);
            continue;
        }
        if (!/^sha256:[a-f0-9]{64}$/.test(definitionDigest)) {
            errors.push(`Action ${actionId} has no valid definition digest.`);
            continue;
        }
        if (!publicTool || seenTools.has(publicTool)) {
            errors.push(`Action ${actionId} has no unique exact public tool.`);
            continue;
        }
        seenTools.add(publicTool);
        if (!discovered.has(publicTool)) {
            errors.push(`Action ${actionId} is missing its exact discovered public tool.`);
            continue;
        }
        if (!isCanonicalCompletion(candidate.completion)) {
            errors.push(`Action ${actionId} has an unsupported completion contract.`);
            continue;
        }
        actions.push(Object.freeze({ actionId, definitionDigest, publicTool, confirmationMode, completionMode }));
    }
    if (actions.length !== sourceActions.length) errors.push("The mutation action catalog is not fully admissible.");
    return {
        valid: errors.length === 0,
        errors,
        protocol: "seller.mutation",
        actions: errors.length === 0 ? Object.freeze(actions) : [],
    };
}

export function selectSellerMutationAction(admission, actionId) {
    if (!admission?.valid || !Array.isArray(admission.actions)) return null;
    return admission.actions.find((action) => action.actionId === actionId) ?? null;
}

export function routeForSellerMutationTool(admission, toolName, role = "public") {
    if (!admission?.valid || !Array.isArray(admission.actions)) return null;
    const bare = bareSellerToolName(toolName);
    if (role !== "public") return null;
    return admission.actions.find((action) => action.publicTool === bare) ?? null;
}
