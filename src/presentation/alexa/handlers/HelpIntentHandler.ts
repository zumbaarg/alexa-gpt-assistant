import { getIntentName, getRequestType, type RequestHandler } from 'ask-sdk-core';

import { createPlainTextResponse } from '../createPlainTextResponse.js';

const HELP_MESSAGE = 'Puedes decirme cualquier cosa y yo te responderé. ¿En qué puedo ayudarte?';

export const HelpIntentHandler: RequestHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
      getIntentName(handlerInput.requestEnvelope) === 'AMAZON.HelpIntent';
  },
  handle(handlerInput) {
    return createPlainTextResponse(handlerInput, HELP_MESSAGE);
  },
};
