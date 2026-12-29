Hi Jonas,

You're right, and most of this was our fault. No updates are lost.

**What happened**

- **Thursday 28 May:** we released a change that made our signature not match the body we sent. You check
  signatures, as you should, so you turned our webhooks away. The shops you know probably don't check them.
  We also stopped trying after the first refusal, when our docs promise 8 tries.
- **Monday 1 June:** you moved your receiver and set up a redirect. We don't follow redirects, for security.
  Our dashboard should have told you, but it showed those as delivered. That was wrong too.

**What we did**

Signatures match again, a refused webhook is retried as documented, and a redirect now shows as not
delivered.

**What we need from you**

Please confirm that your new address is `/webhooks/parcelry` on the same host. Once you do, I'll switch it on
our side and send the 12 updates you missed since Thursday, in order. They keep their original event `id` and
`created_at`, so you can skip any you've already handled.

I'm sorry for the week your customers had.
