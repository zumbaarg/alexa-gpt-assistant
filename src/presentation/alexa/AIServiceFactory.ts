import type { AIService } from '../../application/ai/index.js';
import type { ConversationSession } from '../../application/conversation/index.js';

/**
 * Builds a request-scoped application service.
 *
 * Alexa Lambda containers are reused across invocations and users, so the
 * conversation history must never be shared between requests.
 */
export type AIServiceFactory = (conversationSession: ConversationSession) => AIService;
