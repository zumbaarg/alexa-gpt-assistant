import { ConversationSession, type ConversationMessage } from '../conversation/index.js';
import { AssistantInstructions } from './AssistantInstructions.js';

const DEFAULT_HISTORY_WINDOW_SIZE = 20;

/**
 * Central prompt-construction boundary for application behavior.
 *
 * It separates assistant instructions from user messages and preserves history
 * in a bounded, future-friendly structure.
 */
export class PromptBuilder {
  public constructor(
    private readonly assistantInstructions: AssistantInstructions = new AssistantInstructions(),
    private readonly historyWindowSize: number = DEFAULT_HISTORY_WINDOW_SIZE,
  ) {}

  public build(conversationSession: ConversationSession, prompt: string): string {
    const userPrompt = prompt.trim();
    const history = conversationSession.getRecentMessages(this.historyWindowSize);

    if (userPrompt.length === 0) {
      return prompt;
    }

    const promptParts: string[] = [];
    const instructions = this.assistantInstructions.getInstructions();

    if (instructions.length > 0) {
      promptParts.push(this.formatSystemInstructions(instructions));
    }

    if (history.length > 0) {
      promptParts.push(...history.map((message) => this.formatMessage(message)));
    }

    promptParts.push(this.formatMessage({ role: 'user', content: userPrompt }));

    return promptParts.join('\n\n');
  }

  private formatSystemInstructions(instructions: string): string {
    return `System: ${instructions}`;
  }

  private formatMessage(message: ConversationMessage): string {
    const speaker = message.role === 'user' ? 'User' : 'Assistant';

    return `${speaker}: ${message.content}`;
  }
}
