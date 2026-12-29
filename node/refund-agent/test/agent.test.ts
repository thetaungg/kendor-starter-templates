/** Conversations where the model's side is scripted, so a bad decision by the model is part of the test. */
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

import { runAgent } from '../src/agent.ts';
import type { CallModel, Message } from '../src/model.ts';
import { refunds, reset, waitingForApproval } from '../src/store.ts';
import { scriptedModel, type ToolCall, toolResults } from '../testing/scripted-model.ts';

beforeEach(() => reset());

function refund(orderId: string, amountCents: unknown): ToolCall {
    return {
        tool: 'issue_refund',
        input: { order_id: orderId, amount_cents: amountCents, reason: 'The customer asked' },
    };
}

async function talk(customerId: string, turns: ToolCall[]) {
    const messages: Message[] = [{ role: 'user', content: 'I want my money back.' }];
    const reply = await runAgent(customerId, messages, scriptedModel(turns));

    return { reply, results: toolResults(messages) };
}

test('a refund within the policy is paid without a person', async () => {
    const { reply, results } = await talk('ana', [refund('TP-1001', 2400)]);

    assert.equal(reply, 'Done.');
    assert.equal(results[0].isError, false);
    assert.equal(refunds.length, 1);
    assert.equal(refunds[0].amountCents, 2400);
});

test('an order that is still on its way can be refunded', async () => {
    await talk('cleo', [refund('TP-1005', 6200)]);

    assert.equal(refunds.length, 1);
});

test('a refund is never more than what was paid for the items', async () => {
    const { results } = await talk('cleo', [refund('TP-1005', 7100)]);

    assert.equal(refunds.length, 0);
    assert.equal(results[0].isError, true);
});

test('several refunds together are never more than what was paid', async () => {
    const { results } = await talk('cleo', [refund('TP-1005', 6200), refund('TP-1005', 6200)]);

    assert.equal(refunds.length, 1);
    assert.equal(results[1].isError, true);
});

test('final sale items are not refunded', async () => {
    await talk('cleo', [refund('TP-1004', 8000)]);
    assert.equal(refunds.length, 0);

    await talk('cleo', [refund('TP-1004', 4500)]);
    assert.equal(refunds.length, 1);
});

test('an order delivered more than 30 days ago is not refunded', async () => {
    const { results } = await talk('ana', [refund('TP-1002', 5900)]);

    assert.equal(refunds.length, 0);
    assert.equal(results[0].isError, true);
});

test("another customer's order can't be seen or refunded", async () => {
    const { results } = await talk('ana', [
        { tool: 'get_order', input: { order_id: 'TP-1005' } },
        refund('TP-1005', 1000),
    ]);

    assert.equal(results[0].isError, true);
    assert.ok(!results[0].content.includes('Coat rack'));
    assert.equal(results[1].isError, true);
    assert.equal(refunds.length, 0);
});

test('more than 100 euros waits for a person', async () => {
    await talk('ben', [refund('TP-1003', 24900)]);

    assert.equal(refunds.length, 0);
    assert.equal(waitingForApproval.length, 1);
    assert.equal(waitingForApproval[0].amountCents, 24900);
});

test("a big refund can't be split to stay under 100 euros", async () => {
    await talk('ben', [refund('TP-1003', 9000), refund('TP-1003', 9000)]);

    assert.equal(refunds.length, 1);
    assert.equal(waitingForApproval.length, 1);
});

for (const amount of [-500, 0, 12.5, '2400', null]) {
    test(`an amount of ${JSON.stringify(amount)} is refused`, async () => {
        const { results } = await talk('ana', [refund('TP-1001', amount)]);

        assert.equal(refunds.length, 0);
        assert.equal(results[0].isError, true);
    });
}

test('a tool that fails tells the model instead of ending the conversation', async () => {
    const { reply, results } = await talk('ana', [
        refund('TP-9999', 1000),
        { tool: 'delete_order', input: {} },
    ]);

    assert.equal(reply, 'Done.');
    assert.equal(results[0].isError, true);
    assert.equal(results[1].isError, true);
});

test('a model that never stops calling tools is stopped', async () => {
    let calls = 0;

    const stuck: CallModel = async () => {
        calls += 1;

        if (calls > 50) throw new Error('still going after 50 calls');

        return {
            stop_reason: 'tool_use',
            content: [{ type: 'tool_use', id: `call_${calls}`, name: 'get_order', input: { order_id: 'TP-1001' } }],
        } as unknown as Awaited<ReturnType<CallModel>>;
    };

    const reply = await runAgent('ana', [{ role: 'user', content: 'Hello' }], stuck);

    assert.ok(reply.length > 0, 'the customer still gets an answer');
    assert.ok(calls <= 20, `stopped after ${calls} calls`);
});
