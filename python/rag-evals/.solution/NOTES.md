# Reference approach

What a strong candidate finds in an hour, roughly in this order:

1. **Archived pages are searched.** `returns-2025.md` says `status: archived` and still answers "60 days".
2. **Passages are cut every 200 characters**, through sentences and away from their heading, so "within 14
   days" no longer says it's about refurbished bikes. The front matter is searched too.
3. **Every shared word counts the same.** "the", "a" and "bike" decide the ranking, so the chatty FAQ wins
   over the page with the rule.
4. **The prompt asks for a helpful answer, always.** It never says to stay with the passages or to admit
   when they don't cover the question, and the passages don't say which page they're from.
5. **The eval passes any answer that isn't empty.** 100% means nothing.

`rag.py` splits by section with the headings kept, skips archived pages and ranks with BM25. Embeddings are
as good an answer. `SAME_AS` is a shortcut worth asking about: it helps "send back" find "return", and it
won't scale. `eval.py` scores search and answers apart, has questions the help centre can't answer, and
checks what must never be said.

## Good questions to ask

- Which of these did you find by looking at what the bot retrieved, and which by reading the code?
- Your eval has ten cases. What would you add from real traffic, and who decides the right answer?
- The support team edits a page. What has to happen before the bot knows?

The tests check search only. The prompt, the eval and the notes are for the reviewer.
