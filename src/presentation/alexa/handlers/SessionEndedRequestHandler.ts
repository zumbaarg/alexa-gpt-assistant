import { type RequestHandler } from 'ask-sdk-core';

import { isRequestType } from './requestMatchers.js';

export const SessionEndedRequestHandler: RequestHandler = {
  canHandle(handlerInput) {
    return isRequestType(handlerInput, 'SessionEndedRequest');
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};
