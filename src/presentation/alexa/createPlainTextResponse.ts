import type { HandlerInput } from 'ask-sdk-core';
import type { Response, ui } from 'ask-sdk-model';

function createPlainTextSpeech(message: string): ui.PlainTextOutputSpeech {
  return {
    type: 'PlainText',
    text: message,
  };
}

export interface PlainTextResponseOptions {
  readonly shouldEndSession?: boolean;
  readonly reprompt?: string;
}

/** Builds a plain-text Alexa response through the SDK response builder. */
export function createPlainTextResponse(
  handlerInput: HandlerInput,
  message: string,
  options: PlainTextResponseOptions = {},
): Response {
  const shouldEndSession = options.shouldEndSession ?? false;
  const reprompt = options.reprompt ?? message;

  const responseBuilder = handlerInput.responseBuilder
    .speak(message)
    .withShouldEndSession(shouldEndSession);

  if (!shouldEndSession) {
    responseBuilder.reprompt(reprompt);
  }

  const response = responseBuilder.getResponse();
  response.outputSpeech = createPlainTextSpeech(message);

  if (!shouldEndSession) {
    response.reprompt = { outputSpeech: createPlainTextSpeech(reprompt) };
  }

  return response;
}
