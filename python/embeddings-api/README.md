# The embeddings API can't keep up

Helpdesk search at Quayside turns every support article into a vector with a small encoder that runs
behind this API, on a GPU. The search team is re-indexing a million articles for a new language. Omar, who
runs the indexer:

> At this rate the re-index takes most of a week, and while it runs, searches that need a vector wait
> behind it. We paid for a GPU and it's barely warm.

You have **60 minutes**.

## What we need

1. **Measure first.** Start the API (it runs in the preview), then run `python load_test.py` in a terminal.
   Find out where the time goes and write it in [`NOTES.md`](NOTES.md).
2. **Make it fast.** As many texts a second as you can, with `--concurrency 4` and `--concurrency 16`.
3. **The same vectors.** Search already holds a million vectors made by this code. A text has to get the
   same vector it gets today, whatever else is in its request.
4. **Before and after.** Put the numbers in the notes, and how you made sure the vectors didn't change.

## Working here

- `nvidia-smi` shows the GPU and how busy it is. Keep `watch -n 0.5 nvidia-smi` open while the load
  test runs.
- The preview has the API's own docs at `/docs`. Restart the `app` service after a change.
- The **Tests** tab runs `test_embedder.py` on the CPU: it checks the vectors, not the speed.

```
embedder.py      texts in, vectors out: most of your work is here
main.py          the API
model.py         the encoder (read-only: its weights must not change)
tokenizer.py     words to ids (read-only)
load_test.py     the indexer's traffic (read-only)
```

Keep `Embedder.embed(texts)`, what it takes and what it returns: the API and the tests use it.
