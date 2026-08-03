import { type ErrorHandler } from 'ask-sdk-core';

import { logger } from '../../../infrastructure/logger/index.js';
import { createPlainTextResponse } from '../createPlainTextResponse.js';

const ERROR_MESSAGE = 'Lo siento, ocurrió un error. Por favor, intenta nuevamente.';

export const AlexaErrorHandler: ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    logger.error({ err: error, event: 'alexa.request.failed' }, 'Unhandled Alexa request failure');

    return createPlainTextResponse(handlerInput, ERROR_MESSAGE);
  },
};
