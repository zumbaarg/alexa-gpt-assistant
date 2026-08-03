import type { HandlerInput } from 'ask-sdk-core';
import type { Response } from 'ask-sdk-model';

/** Builds a plain-text Alexa response without introducing SSML. */
export function createPlainTextResponse(handlerInput: HandlerInput, message: string): Response {
  return {
    ...handlerInput.responseBuilder.getResponse(),
    outputSpeech: {
      type: 'PlainText',
      text: message,
    },
  };
}
