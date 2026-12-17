# Product list browsing

A seller who asks to look through products and names no count gets a single page. Request page 0 with 100 rows and with the option that reads all pages turned off, as far as the live schema has those fields. Use the filters the seller gave, and choose the level of detail that has the fields they asked about. Show the page. Read on only if the seller asks.

A lower number in the request, for example five products, is the limit to use. A request for several pages or for every matching row is followed page after page, up to that number or up to the final page.

With every page, say how many products it shows, and tell the seller from `hasMore` if there are others. If the result gives a total for the same filters, give that total with its unit and the number still to come. A page can also be short for some other cause. Name the cause and the number that came back.

Keep the continuation of the newest result. If the seller asks to continue, send it back as it is to the tool used before. Add the newly returned products to the running number and keep the newer continuation in place of the older one. A short page without a continuation ends the read. Use the notice in the result to tell the seller where it ended.
