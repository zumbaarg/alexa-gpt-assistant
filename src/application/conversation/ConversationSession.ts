import type { ConversationMessage, ConversationRole } from './ConversationMessage.js';

/** In-memory conversation history scoped to a single application execution. */
export class ConversationSession {
  private readonly messages: ConversationMessage[];
  private static readonly MAX_HISTORY_MESSAGES = 8;

  public constructor(initialMessages: readonly ConversationMessage[] = []) {
    this.messages = [...initialMessages].slice(-ConversationSession.MAX_HISTORY_MESSAGES);
  }

  public addMessage(role: ConversationRole, content: string): void {
    this.messages.push({ role, content });
    if (this.messages.length > ConversationSession.MAX_HISTORY_MESSAGES) {
      this.messages.shift();
    }
  }

  public getMessages(): readonly ConversationMessage[] {
    return [...this.messages];
  }

  public getRecentMessages(maxMessages: number): readonly ConversationMessage[] {
    const startIndex = Math.max(0, this.messages.length - maxMessages);

    return this.messages.slice(startIndex);
  }
}
