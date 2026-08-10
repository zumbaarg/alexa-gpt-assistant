import { ResponseFactory, type HandlerInput } from 'ask-sdk-core';
import type { RequestEnvelope, Slot } from 'ask-sdk-model';

interface HandlerInputDoubleOptions {
  readonly requestType?: string;
  readonly intentName?: string;
  readonly slots?: Record<string, Slot>;
}

/** Minimal `HandlerInput` double backed by the real SDK response builder. */
export function createHandlerInputDouble(options: HandlerInputDoubleOptions = {}): HandlerInput {
  const request =
    options.intentName === undefined
      ? { type: options.requestType ?? 'LaunchRequest', requestId: 'request-id' }
      : {
          type: options.requestType ?? 'IntentRequest',
          requestId: 'request-id',
          intent: { name: options.intentName, slots: options.slots },
        };

  let sessionAttributes: Record<string, unknown> = {};

  return {
    requestEnvelope: { version: '1.0', request } as unknown as RequestEnvelope,
    responseBuilder: ResponseFactory.init(),
    attributesManager: {
      getSessionAttributes: () => sessionAttributes,
      setSessionAttributes: (attributes: Record<string, unknown>) => {
        sessionAttributes = attributes;
      },
    },
  } as unknown as HandlerInput;
}

export function createSlot(value?: string): Slot {
  return {
    name: 'message',
    confirmationStatus: 'NONE',
    ...(value === undefined ? {} : { value }),
  } as Slot;
}

export function speechText(response: { outputSpeech?: unknown }): string | undefined {
  return (response.outputSpeech as { text?: string } | undefined)?.text;
}

export function repromptText(response: { reprompt?: unknown }): string | undefined {
  return (response.reprompt as { outputSpeech?: { text?: string } } | undefined)?.outputSpeech?.text;
}
