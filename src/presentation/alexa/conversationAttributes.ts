import type { ConversationMessage } from '../../application/conversation/index.js';

const CONVERSATION_ATTRIBUTE = 'conversation';
const MAX_STORED_MESSAGES = 8;
const MAX_STORED_CONTENT_LENGTH = 1000;
const MAX_SESSION_ATTRIBUTES_SIZE = 8_192; // ~8KB limit for safe Alexa session payloads
const ROLES: readonly ConversationMessage['role'][] = ['user', 'assistant'];

type SessionAttributes = Record<string, unknown>;

function isConversationMessage(value: unknown): value is ConversationMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as { role?: unknown; content?: unknown };

  return (
    typeof candidate.role === 'string' &&
    ROLES.includes(candidate.role as ConversationMessage['role']) &&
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
  const limitedMessages = messages.slice(Math.max(0, messages.length - MAX_STORED_MESSAGES));
  const updatedAttributes = {
    ...attributes,
    [CONVERSATION_ATTRIBUTE]: limitedMessages,
  };

  if (JSON.stringify(updatedAttributes).length > MAX_SESSION_ATTRIBUTES_SIZE) {
    return {
      ...attributes,
      [CONVERSATION_ATTRIBUTE]: limitedMessages.slice(-Math.floor(MAX_STORED_MESSAGES / 2)),
    };
  }

  return updatedAttributes;
}
