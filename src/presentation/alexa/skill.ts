import { SkillBuilders, type LambdaHandler } from 'ask-sdk-core';

import type { AIServiceFactory } from './AIServiceFactory.js';
import {
  AlexaErrorHandler,
  createChatIntentHandler,
  LaunchRequestHandler,
  SessionEndedRequestHandler,
} from './handlers/index.js';

export interface AlexaSkillOptions {
  /** Skill identifier used to reject requests that do not originate from this skill. */
  readonly skillId: string;
  readonly createAIService: AIServiceFactory;
}

/** Creates the AWS Lambda handler for the Alexa Skill. */
export function createAlexaSkillHandler({ skillId, createAIService }: AlexaSkillOptions): LambdaHandler {
  if (skillId.trim().length === 0) {
    throw new Error('A skill id is required to verify incoming Alexa requests.');
  }

  return SkillBuilders.custom()
    .addRequestHandlers(
      LaunchRequestHandler,
      createChatIntentHandler(createAIService),
      SessionEndedRequestHandler,
    )
    .addErrorHandlers(AlexaErrorHandler)
    .withSkillId(skillId)
    .lambda();
}
