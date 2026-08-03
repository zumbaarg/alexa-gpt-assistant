import { getSlotValue, type RequestHandler } from 'ask-sdk-core';

import { AIService } from '../../../application/ai/index.js';
import { trimToUndefined } from '../../../shared/text/index.js';
import { createPlainTextResponse } from '../createPlainTextResponse.js';
import { isIntentRequest } from './requestMatchers.js';

const MISSING_MESSAGE = 'No entendí tu mensaje. Por favor, intenta nuevamente.';

/** Creates the Alexa handler that delegates chat requests to the application layer. */
export function createChatIntentHandler(aiService: AIService): RequestHandler {
  return {
    canHandle(handlerInput) {
      return isIntentRequest(handlerInput, 'ChatIntent');
    },
    async handle(handlerInput) {
      const message = trimToUndefined(getSlotValue(handlerInput.requestEnvelope, 'message'));

      if (message === undefined) {
        return createPlainTextResponse(handlerInput, MISSING_MESSAGE);
      }

      const response = await aiService.generateResponse(message);

      return createPlainTextResponse(handlerInput, response);
    },
  };
}
