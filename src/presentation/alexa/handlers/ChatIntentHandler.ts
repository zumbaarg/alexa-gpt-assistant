import { getIntentName, getRequestType, getSlotValue, type RequestHandler } from 'ask-sdk-core';

import { AIService } from '../../../application/ai/index.js';
import { CONTINUE_CONVERSATION_REPROMPT } from '../ConversationReprompt.js';
import { createPlainTextResponse } from '../createPlainTextResponse.js';

const MISSING_MESSAGE = 'No entendí tu mensaje. Por favor, intenta nuevamente.';

/** Creates the Alexa handler that delegates chat requests to the application layer. */
export function createChatIntentHandler(aiService: AIService): RequestHandler {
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
        return createPlainTextResponse(
          handlerInput,
          MISSING_MESSAGE,
          CONTINUE_CONVERSATION_REPROMPT,
        );
      }

      const response = await aiService.generateResponse(message);

      return createPlainTextResponse(handlerInput, response, CONTINUE_CONVERSATION_REPROMPT);
    },
  };
}
