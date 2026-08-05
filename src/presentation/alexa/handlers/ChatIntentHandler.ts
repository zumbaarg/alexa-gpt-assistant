import { getIntentName, getRequestType, getSlotValue, type RequestHandler } from 'ask-sdk-core';

import { ConversationSession } from '../../../application/conversation/index.js';
import { createPlainTextResponse } from '../createPlainTextResponse.js';
import { readConversationHistory, writeConversationHistory } from '../conversationAttributes.js';
import type { AIServiceFactory } from '../AIServiceFactory.js';

const MISSING_MESSAGE = 'No entendí tu mensaje. Por favor, intenta nuevamente.';
const TOO_LONG_MESSAGE = 'Tu mensaje es demasiado largo. Por favor, intenta con algo más corto.';
const MAX_MESSAGE_LENGTH = 500;

/** Creates the Alexa handler that delegates chat requests to the application layer. */
export function createChatIntentHandler(createAIService: AIServiceFactory): RequestHandler {
  return {
    canHandle(handlerInput) {
      return (
        getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
        getIntentName(handlerInput.requestEnvelope) === 'ChatIntent'
      );
    },
    async handle(handlerInput) {
      const message = getSlotValue(handlerInput.requestEnvelope, 'message')?.trim();

      if (message === undefined || message.length === 0) {
        return createPlainTextResponse(handlerInput, MISSING_MESSAGE);
      }

      if (message.length > MAX_MESSAGE_LENGTH) {
        return createPlainTextResponse(handlerInput, TOO_LONG_MESSAGE);
      }

      const attributesManager = handlerInput.attributesManager;
      const attributes = attributesManager.getSessionAttributes<Record<string, unknown>>();
      const conversationSession = new ConversationSession(readConversationHistory(attributes));
      const response = await createAIService(conversationSession).generateResponse(message);

      attributesManager.setSessionAttributes(
        writeConversationHistory(attributes, conversationSession.getMessages()),
      );

      return createPlainTextResponse(handlerInput, response);
    },
  };
}
