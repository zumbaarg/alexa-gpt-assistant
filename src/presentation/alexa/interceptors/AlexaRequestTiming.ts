import type { HandlerInput } from 'ask-sdk-core';

const REQUEST_STARTED_AT = 'alexaRequestStartedAt';

function getRequestAttributes(handlerInput: HandlerInput): Record<string, unknown> {
  return handlerInput.attributesManager.getRequestAttributes();
}

export function recordRequestStartTime(handlerInput: HandlerInput): void {
  getRequestAttributes(handlerInput)[REQUEST_STARTED_AT] = Date.now();
}

export function getRequestDurationMs(handlerInput: HandlerInput): number | undefined {
  const startedAt = getRequestAttributes(handlerInput)[REQUEST_STARTED_AT];

  return typeof startedAt === 'number' ? Date.now() - startedAt : undefined;
}
