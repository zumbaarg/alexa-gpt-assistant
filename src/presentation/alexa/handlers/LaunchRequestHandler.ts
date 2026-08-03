import { getRequestType, type RequestHandler } from 'ask-sdk-core';

import { CONTINUE_CONVERSATION_REPROMPT } from '../ConversationReprompt.js';
import { createPlainTextResponse } from '../createPlainTextResponse.js';

const WELCOME_MESSAGE = 'Hola. Estoy lista para conversar.';

export const LaunchRequestHandler: RequestHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  handle(handlerInput) {
    return createPlainTextResponse(handlerInput, WELCOME_MESSAGE, CONTINUE_CONVERSATION_REPROMPT);
  },
};
