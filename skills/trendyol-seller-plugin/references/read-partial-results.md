# Partial results

A result does not hold every row if one of these signs is present:

- It says that it was truncated.
- `hasMore` shows that rows remain.
- It returns a continuation.
- The page it returns is not the final one.

This is expected and is not an error. Every tool result must fit a size limit on the Claude side, and a large read therefore arrives page after page, each with a continuation. A result above the limit is dropped completely, so reads go one page at a time.

The next step depends on the request:

- The user wants all rows, as in an entire list or a precise number. Continue with [read-more-pages.md](read-more-pages.md).
- The user wants a sample, the result comes without a continuation, or the user ends the read. Answer with what you have, and state what the answer includes and what it leaves out.

Tell the user in advance if a read is going to need many pages. With pages still unread, give no precise overall number, ratio or percentage, and do not call the list complete.

Some results say they were made smaller to fit, with less detail or with fields left out. Pass that on to the user. A field left out this way may still exist in the account.
