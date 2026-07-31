import { SkillBuilders } from 'ask-sdk-core';

import {
  AlexaErrorHandler,
  LaunchRequestHandler,
  SessionEndedRequestHandler,
} from './handlers/index.js';

/** AWS Lambda handler for the Alexa Skill bootstrap. */
export const handler = SkillBuilders.custom()
  .addRequestHandlers(LaunchRequestHandler, SessionEndedRequestHandler)
  .addErrorHandlers(AlexaErrorHandler)
  .lambda();
