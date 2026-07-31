export type ConversationRole = 'user' | 'assistant';

/** Provider-independent message stored during one assistant session. */
export interface ConversationMessage {
  readonly role: ConversationRole;
  readonly content: string;
}
