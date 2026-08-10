import { getIntentName, getRequestType, type RequestHandler } from 'ask-sdk-core';

import { createPlainTextResponse } from '../createPlainTextResponse.js';

const FALLBACK_MESSAGE = 'No entendí eso. Por favor, intenta nuevamente con otra frase.';

export const FallbackIntentHandler: RequestHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
      getIntentName(handlerInput.requestEnvelope) === 'AMAZON.FallbackIntent';
  },
  handle(handlerInput) {
    return createPlainTextResponse(handlerInput, FALLBACK_MESSAGE);
  },
};
