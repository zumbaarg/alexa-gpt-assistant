import { SkillBuilders, type LambdaHandler } from 'ask-sdk-core';

import { AIService } from '../../application/ai/index.js';
import {
  AlexaErrorHandler,
  createChatIntentHandler,
  LaunchRequestHandler,
  SessionEndedRequestHandler,
} from './handlers/index.js';

/** Creates the AWS Lambda handler for the Alexa Skill. */
export function createAlexaSkillHandler(aiService: AIService): LambdaHandler {
  return SkillBuilders.custom()
    .addRequestHandlers(
      LaunchRequestHandler,
      createChatIntentHandler(aiService),
      SessionEndedRequestHandler,
    )
    .addErrorHandlers(AlexaErrorHandler)
    .lambda();
}
