import { getIntentName, getRequestType } from 'ask-sdk-core';
import type { HandlerInput } from 'ask-sdk-core';

/** True when the incoming request matches the given Alexa request type. */
export function isRequestType(handlerInput: HandlerInput, requestType: string): boolean {
  return getRequestType(handlerInput.requestEnvelope) === requestType;
}

/** True when the incoming request is an `IntentRequest` for the given intent. */
export function isIntentRequest(handlerInput: HandlerInput, intentName: string): boolean {
  return (
    getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
    getIntentName(handlerInput.requestEnvelope) === intentName
  );
}
