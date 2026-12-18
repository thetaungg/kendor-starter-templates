# Reference approach

`sync.ts` shows the integration a strong candidate lands on: one token, refreshed before it expires
or on `401 token_expired`; `429`s retried after `Retry-After`; pages followed until
`next_page_token` is null; orders deduped by `id` (each page repeats the previous page's last
order). At risk = not shipped, not cancelled, promised more than 2 days ago.
