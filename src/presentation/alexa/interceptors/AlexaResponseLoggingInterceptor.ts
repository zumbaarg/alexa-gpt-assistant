import { type ResponseInterceptor } from 'ask-sdk-core';
import type { Response } from 'ask-sdk-model';

import { logger } from '../../../infrastructure/logger/index.js';
import { getRequestDurationMs } from './AlexaRequestTiming.js';

function getSpeechLength(response: Response | undefined): number | undefined {
  const outputSpeech = response?.outputSpeech;

  if (outputSpeech === undefined) {
    return undefined;
  }

  return outputSpeech.type === 'PlainText' ? outputSpeech.text.length : outputSpeech.ssml.length;
}

/** Records the Alexa response metadata needed to trace a session. */
export const AlexaResponseLoggingInterceptor: ResponseInterceptor = {
  process(handlerInput, response) {
    const request = handlerInput.requestEnvelope.request;

    if (request.type === 'SessionEndedRequest') {
      return;
    }

    logger.info(
      {
        event: 'alexa.response.sent',
        sessionId: handlerInput.requestEnvelope.session?.sessionId ?? null,
        durationMs: getRequestDurationMs(handlerInput),
        hasReprompt: response?.reprompt !== undefined,
        shouldEndSession: response?.shouldEndSession,
        responseType: response?.outputSpeech?.type,
        speechLength: getSpeechLength(response),
      },
      'Alexa response sent',
    );
  },
};
