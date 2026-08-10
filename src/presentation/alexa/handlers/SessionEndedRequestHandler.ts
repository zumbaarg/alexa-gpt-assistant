import { type RequestHandler } from 'ask-sdk-core';
import type { SessionEndedRequest } from 'ask-sdk-model';

import { logger } from '../../../infrastructure/logger/index.js';
import { isRequestType } from './requestMatchers.js';

export const SessionEndedRequestHandler: RequestHandler = {
  canHandle(handlerInput) {
    return isRequestType(handlerInput, 'SessionEndedRequest');
  },
  handle(handlerInput) {
    const request = handlerInput.requestEnvelope.request as SessionEndedRequest;
    const telemetry = {
      event: 'alexa.session.ended',
      requestId: request.requestId,
      reason: request.reason,
      errorType: request.error?.type,
      errorMessage: request.error?.message,
    };

    if (request.error !== undefined) {
      logger.error(telemetry, 'Alexa session ended because of an error');
    } else {
      logger.info(telemetry, 'Alexa session ended');
    }

    return handlerInput.responseBuilder.getResponse();
  },
};
