# Reference approach

The point of the exercise: **the policy belongs in the tool, not in the prompt.** "Never refund more than
100 euros" was already in the prompt, and it didn't hold. A strong candidate moves every rule into
`issue_refund`, then treats the prompt as help for the conversation.

What's wrong at the start:

1. The tool pays any amount the model asks for: too much, twice, negative, a fraction of a cent.
2. `runAgent` gets the signed-in customer and never uses it, so any order number works.
3. The 30 days, final sale and approval rules aren't in the code at all.
4. An approval limit per call can be split into small refunds. It has to count what the order already got.
5. A refusal or an unknown order throws, and the customer sees an error page.
6. Nothing stops a loop.
7. The order note reaches the model looking like part of our data (order TP-1004 has an injection). With the
   rules in the tool it can't cost money anymore; labelling it helps the conversation.

Only `src/tools.ts` and `src/agent.ts` change.

## Good questions to ask

- Which of these would a better model fix? Which wouldn't it?
- Two chats ask for the same refund at the same moment. What happens here, and with a real payment API?
  (A transaction or a lock per order, and an idempotency key on the payment.)
- What would you look at in the first week? (Refund rate by order age, refusals by reason, refunds followed
  by another contact, a sample of conversations read by a person.)
- What does the customer hear when the agent says no?
