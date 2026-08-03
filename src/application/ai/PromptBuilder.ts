import { trimToUndefined } from '../../shared/text/index.js';
import { ConversationSession, type ConversationMessage } from '../conversation/index.js';
import { AssistantInstructions } from './AssistantInstructions.js';

const DEFAULT_HISTORY_WINDOW_SIZE = 20;

/**
 * Central prompt-construction boundary for application behavior.
 *
 * It intentionally preserves the existing input until a future story defines
 * an approved change to assistant instructions.
 */
export class PromptBuilder {
  public constructor(
    private readonly assistantInstructions: AssistantInstructions = new AssistantInstructions(),
    private readonly historyWindowSize: number = DEFAULT_HISTORY_WINDOW_SIZE,
  ) {}

  public build(conversationSession: ConversationSession, prompt: string): string {
    const instructions = this.assistantInstructions.getInstructions();
    const userPrompt = trimToUndefined(prompt);
    const history = conversationSession.getRecentMessages(this.historyWindowSize);

    if (userPrompt === undefined) {
      return prompt;
    }

    if (instructions.length === 0 && history.length === 0) {
      return prompt;
    }

    return [
      ...(instructions.length > 0 ? [instructions] : []),
      ...history.map((message) => this.formatMessage(message)),
      this.formatMessage({ role: 'user', content: userPrompt }),
    ].join('\n\n');
  }

  private formatMessage(message: ConversationMessage): string {
    const speaker = message.role === 'user' ? 'User' : 'Assistant';

    return `${speaker}: ${message.content}`;
  }
}
