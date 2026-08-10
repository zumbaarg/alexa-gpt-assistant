import { type ErrorHandler, getIntentName, getRequestType } from 'ask-sdk-core';

import { createPlainTextResponse } from '../createPlainTextResponse.js';
import { logger } from '../../../infrastructure/logger/index.js';

const ERROR_MESSAGE = 'Lo siento, ocurrió un error. Por favor, intenta nuevamente.';

export const AlexaErrorHandler: ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    const requestType = getRequestType(handlerInput.requestEnvelope);
    const intentName = requestType === 'IntentRequest' ? getIntentName(handlerInput.requestEnvelope) : undefined;
    const sessionId = handlerInput.requestEnvelope.session?.sessionId;
    const requestId = handlerInput.requestEnvelope.request?.requestId;

    logger.error(
      {
        event: 'alexa.error.handler',
        requestType,
        intentName,
        sessionId,
        requestId,
        error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
      },
      'Unhandled Alexa error',
    );

    return createPlainTextResponse(handlerInput, ERROR_MESSAGE, { shouldEndSession: true });
  },
};
