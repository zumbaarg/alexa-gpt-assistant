import { getIntentName, getRequestType, type RequestHandler } from 'ask-sdk-core';

import { createPlainTextResponse } from '../createPlainTextResponse.js';

const GOODBYE_MESSAGE = 'Hasta luego.';

export const CancelAndStopIntentHandler: RequestHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
      ['AMAZON.CancelIntent', 'AMAZON.StopIntent'].includes(getIntentName(handlerInput.requestEnvelope));
  },
  handle(handlerInput) {
    return createPlainTextResponse(handlerInput, GOODBYE_MESSAGE, { shouldEndSession: true });
  },
};
