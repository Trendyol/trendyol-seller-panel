# Finding the Seller tools

Use Claude's tool search to locate the Seller tools. A tool name can begin with the name of the connector.

If `getServerCapabilities` is listed, call it one time in a conversation, and one more time whenever the list of tools changes. Do the same with `getSessionInfo`. If either reports a contract this plugin cannot work with, end the task and tell the user.

The capabilities result names the tools the server really offers, and each operation is a tool of its own. A number or a capability name in that result is a description only. Before any call, locate the tool itself among the listed tools.

Both helpers can be missing. A read-only Seller tool that fits the request is still usable with the schema it shows. A Connect control that is not shown does not block a read either. The server checks the sign-in and the permissions on every request, so follow `seller-auth.md` only after a real authentication error. Never say that a helper confirmed the connection if it was not called, and never ask the user to add a helper.
