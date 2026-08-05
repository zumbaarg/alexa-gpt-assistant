import type { ConversationMessage, ConversationRole } from '../../application/conversation/index.js';

const CONVERSATION_ATTRIBUTE = 'conversation';
const MAX_STORED_MESSAGES = 20;
const MAX_STORED_CONTENT_LENGTH = 2000;
const ROLES: readonly ConversationRole[] = ['user', 'assistant'];

type SessionAttributes = Record<string, unknown>;

function isConversationMessage(value: unknown): value is ConversationMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as { role?: unknown; content?: unknown };

  return (
    typeof candidate.role === 'string' &&
    ROLES.includes(candidate.role as ConversationRole) &&
    typeof candidate.content === 'string' &&
    candidate.content.length > 0 &&
    candidate.content.length <= MAX_STORED_CONTENT_LENGTH
  );
}

/**
 * Reads the conversation history for the current Alexa session.
 *
 * Attributes travel through Alexa, so every entry is validated and bounded
 * before it is used to compose a prompt.
 */
export function readConversationHistory(attributes: SessionAttributes): readonly ConversationMessage[] {
  const stored = attributes[CONVERSATION_ATTRIBUTE];

  if (!Array.isArray(stored)) {
    return [];
  }

  const messages = stored.filter(isConversationMessage);

  return messages.slice(Math.max(0, messages.length - MAX_STORED_MESSAGES));
}

/** Returns session attributes carrying a bounded copy of the conversation history. */
export function writeConversationHistory(
  attributes: SessionAttributes,
  messages: readonly ConversationMessage[],
): SessionAttributes {
  return {
    ...attributes,
    [CONVERSATION_ATTRIBUTE]: messages.slice(Math.max(0, messages.length - MAX_STORED_MESSAGES)),
  };
}
