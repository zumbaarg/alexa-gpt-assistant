import { describe, it, expect, vi } from 'vitest';
import { createChatIntentHandler } from '../../../src/presentation/alexa/handlers/ChatIntentHandler.js';
import type { HandlerInput } from 'ask-sdk-core';

const makeHandlerInput = (message: string) => ({
  requestEnvelope: {
    request: {
      type: 'IntentRequest',
      intent: {
        name: 'ChatIntent',
        slots: {
          message: { value: message },
        },
      },
    },
    session: { sessionId: 'session-1' },
  },
  attributesManager: {
    getSessionAttributes: vi.fn().mockReturnValue({}),
    setSessionAttributes: vi.fn(),
  },
  responseBuilder: {
    speak: vi.fn().mockReturnThis(),
    withShouldEndSession: vi.fn().mockReturnThis(),
    reprompt: vi.fn().mockReturnThis(),
    getResponse: vi.fn().mockReturnValue({}),
  },
});

const makeAIService = () => ({
  generateResponse: vi.fn().mockResolvedValue('respuesta'),
});

describe('ChatIntentHandler', () => {
  it('returns a valid response for a normal message', async () => {
    const handlerInput = makeHandlerInput('hola') as unknown as HandlerInput;
    const handler = createChatIntentHandler(() => makeAIService());

    const response = await handler.handle(handlerInput);

    expect(response).toBeDefined();
    expect(handlerInput.attributesManager.setSessionAttributes).toHaveBeenCalled();
  });
});
