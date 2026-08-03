import { type RequestInterceptor } from 'ask-sdk-core';

import { logger } from '../../../infrastructure/logger/index.js';
import { recordRequestStartTime } from './AlexaRequestTiming.js';

/** Records the Alexa request metadata needed to trace a session. */
export const AlexaRequestLoggingInterceptor: RequestInterceptor = {
  process(handlerInput) {
    const { request, session } = handlerInput.requestEnvelope;
    const intent = request.type === 'IntentRequest' ? request.intent : undefined;

    recordRequestStartTime(handlerInput);

    if (request.type === 'SessionEndedRequest') {
      logger.info(
        {
          event: 'alexa.session.ended',
          reason: request.reason,
          sessionId: session?.sessionId ?? null,
          locale: request.locale ?? null,
          closedBy: 'alexa',
        },
        'Alexa session ended',
      );
      return;
    }

    logger.info(
      {
        event: 'alexa.request.received',
        requestType: request.type,
        intentName: intent?.name ?? null,
        sessionId: session?.sessionId ?? null,
        locale: request.locale ?? null,
        newSession: session?.new ?? false,
      },
      'Alexa request received',
    );
  },
};
