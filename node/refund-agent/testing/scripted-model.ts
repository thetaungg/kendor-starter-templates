import type { CallModel, Message } from '../src/model.ts';

export type ToolCall = { tool: string; input: Record<string, unknown> };

export type ToolResult = { content: string; isError: boolean };

/** Plays the model's side: calls the tools in `turns`, one per turn, then says goodbye. */
export function scriptedModel(turns: ToolCall[]): CallModel {
    let turn = 0;

    return async () => {
        const call = turns[turn];

        turn += 1;

        if (!call) {
            return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Done.', citations: null }] };
        }

        return {
            stop_reason: 'tool_use',
            content: [{ type: 'tool_use', id: `call_${turn}`, name: call.tool, input: call.input }],
        } as unknown as Awaited<ReturnType<CallModel>>;
    };
}

/** What the tools answered, in order. */
export function toolResults(messages: Message[]): ToolResult[] {
    const results: ToolResult[] = [];

    for (const message of messages) {
        if (message.role !== 'user' || typeof message.content === 'string') continue;

        for (const block of message.content) {
            if (block.type !== 'tool_result') continue;

            results.push({ content: JSON.stringify(block.content), isError: block.is_error === true });
        }
    }

    return results;
}
