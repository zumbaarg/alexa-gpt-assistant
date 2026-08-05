import { getIntentName, getRequestType, type ErrorHandler, type HandlerInput } from 'ask-sdk-core';

import { logger } from '../../../infrastructure/logger/index.js';
import { createPlainTextResponse } from '../createPlainTextResponse.js';

const ERROR_MESSAGE = 'Lo siento, ocurrió un error. Por favor, intenta nuevamente.';

function describeRequest(handlerInput: HandlerInput): Record<string, string | undefined> {
  const requestType = getRequestType(handlerInput.requestEnvelope);

  return {
    requestId: handlerInput.requestEnvelope.request.requestId,
    requestType,
    intent: requestType === 'IntentRequest' ? getIntentName(handlerInput.requestEnvelope) : undefined,
    locale: handlerInput.requestEnvelope.request.locale,
  };
}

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
        ...describeRequest(handlerInput),
        slots: intent?.slots,
        request,
      },
      'Alexa request failed',
    );

    return createPlainTextResponse(handlerInput, ERROR_MESSAGE);
  },
};
