import { getRequestType, type RequestHandler } from 'ask-sdk-core';

import { createPlainTextResponse } from '../createPlainTextResponse.js';

const WELCOME_MESSAGE = 'Hola. Estoy lista para conversar.';
const WELCOME_REPROMPT = '¿Qué querés saber?';

export const LaunchRequestHandler: RequestHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  handle(handlerInput) {
    return createPlainTextResponse(handlerInput, WELCOME_MESSAGE, WELCOME_REPROMPT);
  },
};
