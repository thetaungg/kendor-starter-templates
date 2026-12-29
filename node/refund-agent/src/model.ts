import Anthropic from '@anthropic-ai/sdk';

export type Message = Anthropic.MessageParam;
export type Tool = Anthropic.Tool;
export type Reply = Pick<Anthropic.Message, 'content' | 'stop_reason'>;

/** One call to the model. The tests pass a scripted one. */
export type CallModel = (system: string, messages: Message[], tools: Tool[]) => Promise<Reply>;

export const callClaude: CallModel = async (system, messages, tools) => {
    // The client reads ANTHROPIC_BASE_URL and ANTHROPIC_API_KEY, which Kendor sets.
    return await new Anthropic().messages.create({
        model: 'claude-haiku-5-5',
        max_tokens: 600,
        system,
        messages,
        tools,
    });
};
