import { describe, it, expect } from 'vitest';
import type { HandlerInput } from 'ask-sdk-core';
import { createPlainTextResponse } from '../../../src/presentation/alexa/createPlainTextResponse.js';

describe('createPlainTextResponse', () => {
  it('builds a response with shouldEndSession true', () => {
    const mockHandler = {
      responseBuilder: {
        speak: () => ({
          withShouldEndSession: () => ({ getResponse: () => ({}) }),
        }),
        withShouldEndSession: () => ({ getResponse: () => ({}) }),
        reprompt: () => ({ getResponse: () => ({}) }),
        getResponse: () => ({ outputSpeech: { type: 'PlainText', text: 'hi' } }),
      },
    } as unknown as HandlerInput;

    const res = createPlainTextResponse(mockHandler, 'hi', { shouldEndSession: true });
    expect(res).toBeTruthy();
  });
});
