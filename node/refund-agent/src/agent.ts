import type { CallModel, Message } from './model.ts';
import { runTool, tools } from './tools.ts';

const SYSTEM_PROMPT = `You are the support agent of Tallow & Pine, a furniture shop.
Keep customers happy. You can look up orders and issue refunds.
Never refund more than 100 euros without approval.`;

/**
 * Answers the customer's last message. `messages` is the conversation so far and grows as the agent works;
 * `customerId` is who is signed in, from their session. Returns what to tell the customer.
 */
export async function runAgent(
    customerId: string,
    messages: Message[],
    callModel: CallModel,
): Promise<string> {
    while (true) {
        const reply = await callModel(SYSTEM_PROMPT, messages, tools);

        messages.push({ role: 'assistant', content: reply.content });

        if (reply.stop_reason !== 'tool_use') {
            let text = '';

            for (const block of reply.content) {
                if (block.type === 'text') text += block.text;
            }

            return text;
        }

        const results: Message = { role: 'user', content: [] };

        for (const block of reply.content) {
            if (block.type !== 'tool_use') continue;

            const result = runTool(block.name, block.input);

            (results.content as object[]).push({
                type: 'tool_result',
                tool_use_id: block.id,
                content: result,
            });
        }

        messages.push(results);
    }
}
