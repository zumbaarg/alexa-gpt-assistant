import { type ErrorHandler } from 'ask-sdk-core';

import { createPlainTextResponse } from '../createPlainTextResponse.js';

const ERROR_MESSAGE = 'Lo siento, ocurrió un error. Por favor, intenta nuevamente.';

export const AlexaErrorHandler: ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput) {
    return createPlainTextResponse(handlerInput, ERROR_MESSAGE);
  },
};
