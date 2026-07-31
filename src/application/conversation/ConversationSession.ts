import type { ConversationMessage, ConversationRole } from './ConversationMessage.js';

const DEFAULT_MAX_MESSAGES = 20;

/** In-memory conversation history scoped to a single application execution. */
export class ConversationSession {
  private readonly messages: ConversationMessage[] = [];

  public constructor(private readonly maxMessages: number = DEFAULT_MAX_MESSAGES) {}

  public addMessage(role: ConversationRole, content: string): void {
    this.messages.push({ role, content });
    this.removeExpiredMessages();
  }

  public getMessages(): readonly ConversationMessage[] {
    return [...this.messages];
  }

  private removeExpiredMessages(): void {
    const expiredMessageCount = this.messages.length - this.maxMessages;

    if (expiredMessageCount > 0) {
      this.messages.splice(0, expiredMessageCount);
    }
  }
}
