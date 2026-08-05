import type { HandlerInput } from 'ask-sdk-core';
import type { Response, ui } from 'ask-sdk-model';

function createPlainTextSpeech(message: string): ui.PlainTextOutputSpeech {
  return { type: 'PlainText', text: message };
}

/** Builds a plain-text Alexa response through the SDK response builder, keeping the session open. */
export function createPlainTextResponse(
  handlerInput: HandlerInput,
  message: string,
  reprompt: string = message,
): Response {
  const response = handlerInput.responseBuilder
    .speak(message)
    .reprompt(reprompt)
    .withShouldEndSession(false)
    .getResponse();

  response.outputSpeech = createPlainTextSpeech(message);
  response.reprompt = { outputSpeech: createPlainTextSpeech(reprompt) };

  return response;
}
