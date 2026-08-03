import { type ErrorHandler } from 'ask-sdk-core';

import { logger } from '../../../infrastructure/logger/index.js';
import { createPlainTextResponse } from '../createPlainTextResponse.js';

const ERROR_MESSAGE = 'Lo siento, ocurrió un error. Por favor, intenta nuevamente.';

export const AlexaErrorHandler: ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    const request = handlerInput.requestEnvelope.request;
    const intent = request.type === 'IntentRequest' ? request.intent : undefined;

    logger.error(
      {
        err: error,
        event: 'alexa.request.failed',
        requestType: request.type,
        intentName: intent?.name,
        slots: intent?.slots,
        request,
      },
      'Alexa request failed',
    );

    return createPlainTextResponse(handlerInput, ERROR_MESSAGE);
  },
};
