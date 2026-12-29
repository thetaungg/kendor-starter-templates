# Reference approach

Two causes, one after the other, and a third problem that hid them:

1. **28 May, release 2.14.0.** The signature is computed over the JSON text when the event is created. The
   body is built again from a `jsonb` column, which doesn't keep the order of the keys. The bytes differ, so
   any customer that checks signatures answers `401`. The others never noticed.
2. **1 June, Halden's move.** Their old address answers `308`. `statusCode < 400` counts that as delivered.
3. **Every 4xx was final**, so nothing was retried. The docs promise 8 tries and only `410` stops them.

`src/webhooks.js` signs the exact text it sends, counts only 2xx as delivered and retries the rest.
`replay.js` sets the new address and queues what Halden missed (12 events). The event's `id` stays the same.

## What to look for

- Did they reproduce it (the receiver's log says "the signature does not match") before editing?
- Following redirects again is the wrong fix: 2.12.1 in the changelog says why we stopped.
- Changing Halden's address without asking is a judgement call. Good candidates ask, or say it in the reply.
- The reply: owns our part, says plainly nothing is lost, has one clear request, no internal detail that
  doesn't help Jonas.

## In a live interview

Play Jonas. He knows his system, he's short on time, and if asked he confirms the new address at once.
