import { type RequestHandler } from 'ask-sdk-core';

import { createPlainTextResponse } from '../createPlainTextResponse.js';
import { isRequestType } from './requestMatchers.js';

const WELCOME_MESSAGE = 'Hola. Estoy lista para conversar.';
const WELCOME_REPROMPT = '¿Qué querés saber?';

export const LaunchRequestHandler: RequestHandler = {
  canHandle(handlerInput) {
    return isRequestType(handlerInput, 'LaunchRequest');
  },
  handle(handlerInput) {
    return createPlainTextResponse(handlerInput, WELCOME_MESSAGE, { reprompt: WELCOME_REPROMPT });
  },
};
