import type { HandlerInput } from 'ask-sdk-core';
import type { Response, ui } from 'ask-sdk-model';

function createPlainTextSpeech(message: string): ui.PlainTextOutputSpeech {
  return { type: 'PlainText', text: message };
}

/** Builds a plain-text Alexa response through the SDK response builder. */
export function createPlainTextResponse(
  handlerInput: HandlerInput,
  message: string,
  reprompt?: string,
): Response {
  const responseBuilder = handlerInput.responseBuilder.speak(message);

  if (reprompt !== undefined) {
    responseBuilder.reprompt(reprompt).withShouldEndSession(false);
  }

  const response = responseBuilder.getResponse();
  response.outputSpeech = createPlainTextSpeech(message);

  if (reprompt !== undefined) {
    response.reprompt = { outputSpeech: createPlainTextSpeech(reprompt) };
  }

  return response;
}
