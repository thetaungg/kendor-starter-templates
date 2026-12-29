# Reference approach

1. **Answers race.** A short search takes longer, so its answer arrives after the longer one and wins. Abort
   the older request (or ignore its answer). Waiting for the typing to stop makes it rarer; it isn't the fix.
2. **The page number stays** when the search changes, so page 3 of a one-page result is empty: Nora's empty
   page. "Next" also never stops.
3. **Errors are swallowed.** `fetch` doesn't fail on a 500, and `result.orders` is then undefined: the page
   crashes and goes white. That's the other empty page.
4. **Orders are `div`s with `onClick`**, the close button is a `span`, neither field has a name and the focus
   ring is switched off.
5. `key={index}` reuses rows. It does no harm here and will once a row holds state.

The reference splits the page into `useFilters` (the URL), `useOrders` (loading) and the page itself. A query
library is a fine answer too: ask what it does about the race.

## Good questions to ask

- Show me the race in the preview. How do you know it's gone?
- What happens between typing and the new list? What does Sam's screen reader say?
- What should Back do after a search, and after opening an order?
