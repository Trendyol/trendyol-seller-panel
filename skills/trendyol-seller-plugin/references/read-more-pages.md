# Reading further pages

If the user wants all rows and the result returned a continuation, make the following request with the same tool and send the continuation back just as the result gave it. Add the rows of each page to those you already have. Continue this way as long as the result returns a continuation, or end sooner if the user has enough.

Leave the continuation as it is. It is tied to the first request, and a different filter in the middle of a read fails or returns other rows than expected without notice.

A continuation of Seller data goes into the input of the Seller tool. It has nothing to do with the pages of Claude's tool search.
