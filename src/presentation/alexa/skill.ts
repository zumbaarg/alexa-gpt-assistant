import { SkillBuilders, type LambdaHandler } from 'ask-sdk-core';

import { AIService } from '../../application/ai/index.js';
import {
  AlexaErrorHandler,
  createChatIntentHandler,
  LaunchRequestHandler,
  SessionEndedRequestHandler,
} from './handlers/index.js';
import { AlexaRequestLoggingInterceptor } from './interceptors/AlexaRequestLoggingInterceptor.js';
import { AlexaResponseLoggingInterceptor } from './interceptors/AlexaResponseLoggingInterceptor.js';

/** Creates the AWS Lambda handler for the Alexa Skill. */
export function createAlexaSkillHandler(aiService: AIService): LambdaHandler {
  return SkillBuilders.custom()
    .addRequestInterceptors(AlexaRequestLoggingInterceptor)
    .addRequestHandlers(
      LaunchRequestHandler,
      createChatIntentHandler(aiService),
      SessionEndedRequestHandler,
    )
    .addErrorHandlers(AlexaErrorHandler)
    .addResponseInterceptors(AlexaResponseLoggingInterceptor)
    .lambda();
}
