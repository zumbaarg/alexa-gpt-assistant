import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AIService } from '../../../../src/application/ai/AIService.js';
import { createChatIntentHandler } from '../../../../src/presentation/alexa/handlers/ChatIntentHandler.js';
import { AlexaErrorHandler } from '../../../../src/presentation/alexa/handlers/ErrorHandler.js';
import { LaunchRequestHandler } from '../../../../src/presentation/alexa/handlers/LaunchRequestHandler.js';
import { SessionEndedRequestHandler } from '../../../../src/presentation/alexa/handlers/SessionEndedRequestHandler.js';
import { createHandlerInputDouble, createSlot, repromptText, speechText } from '../handlerInputDouble.js';

const mocks = vi.hoisted(() => ({ loggerInfo: vi.fn(), loggerError: vi.fn() }));

vi.mock('../../../../src/infrastructure/logger/index.js', () => ({
  logger: { info: mocks.loggerInfo, error: mocks.loggerError },
}));

function createAIService(response = 'respuesta'): {
  service: AIService;
  generateResponse: ReturnType<typeof vi.fn>;
} {
  const generateResponse = vi.fn(async () => response);

  return { service: { generateResponse } as unknown as AIService, generateResponse };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('LaunchRequestHandler', () => {
  it('handles LaunchRequest only', () => {
    expect(LaunchRequestHandler.canHandle(createHandlerInputDouble({ requestType: 'LaunchRequest' }))).toBe(
      true,
    );
    expect(
      LaunchRequestHandler.canHandle(createHandlerInputDouble({ requestType: 'SessionEndedRequest' })),
    ).toBe(false);
  });

  it('greets the user and keeps the session open with a reprompt', async () => {
    const response = await LaunchRequestHandler.handle(createHandlerInputDouble());

    expect(speechText(response)).toBe('Hola. Estoy lista para conversar.');
    expect(repromptText(response)).toBe('¿Qué querés saber?');
    expect(response.shouldEndSession).toBe(false);
  });
});

describe('SessionEndedRequestHandler', () => {
  it('handles SessionEndedRequest only', () => {
    expect(
      SessionEndedRequestHandler.canHandle(createHandlerInputDouble({ requestType: 'SessionEndedRequest' })),
    ).toBe(true);
    expect(SessionEndedRequestHandler.canHandle(createHandlerInputDouble())).toBe(false);
  });

  it('answers without speech', async () => {
    const response = await SessionEndedRequestHandler.handle(
      createHandlerInputDouble({ requestType: 'SessionEndedRequest' }),
    );

    expect(response.outputSpeech).toBeUndefined();
  });
});

describe('AlexaErrorHandler', () => {
  it('handles every error', () => {
    expect(AlexaErrorHandler.canHandle(createHandlerInputDouble(), new Error('boom'))).toBe(true);
  });

  it('apologizes to the user', async () => {
    const response = await AlexaErrorHandler.handle(createHandlerInputDouble(), new Error('boom'));

    expect(speechText(response)).toBe('Lo siento, ocurrió un error. Por favor, intenta nuevamente.');
  });

  it('logs the failing request without intent details for non-intent requests', async () => {
    const error = new Error('boom');

    await AlexaErrorHandler.handle(createHandlerInputDouble({ requestType: 'LaunchRequest' }), error);

    expect(mocks.loggerError).toHaveBeenCalledOnce();
    expect(mocks.loggerError.mock.calls[0]?.[0]).toMatchObject({
      err: error,
      event: 'alexa.request.failed',
      requestType: 'LaunchRequest',
      intent: undefined,
      slots: undefined,
    });
  });

  it('logs the intent name and slots when an intent request fails', async () => {
    const slots = { message: createSlot('hola') };

    await AlexaErrorHandler.handle(
      createHandlerInputDouble({ requestType: 'IntentRequest', intentName: 'ChatIntent', slots }),
      new Error('boom'),
    );

    expect(mocks.loggerError.mock.calls[0]?.[0]).toMatchObject({
      requestType: 'IntentRequest',
      intent: 'ChatIntent',
      slots,
    });
  });
});

describe('createChatIntentHandler', () => {
  const chatIntentInput = (slotValue?: string) =>
    createHandlerInputDouble({
      requestType: 'IntentRequest',
      intentName: 'ChatIntent',
      slots: { message: createSlot(slotValue) },
    });

  it('handles ChatIntent only', () => {
    const handler = createChatIntentHandler(() => createAIService().service);

    expect(handler.canHandle(chatIntentInput('hola'))).toBe(true);
    expect(
      handler.canHandle(
        createHandlerInputDouble({ requestType: 'IntentRequest', intentName: 'AMAZON.HelpIntent' }),
      ),
    ).toBe(false);
    expect(handler.canHandle(createHandlerInputDouble({ requestType: 'LaunchRequest' }))).toBe(false);
  });

  it('speaks the assistant response for the trimmed slot value', async () => {
    const { service, generateResponse } = createAIService('la respuesta');
    const handler = createChatIntentHandler(() => service);

    const response = await handler.handle(chatIntentInput('  hola  '));

    expect(generateResponse).toHaveBeenCalledWith('hola');
    expect(speechText(response)).toBe('la respuesta');
  });

  it('asks the user to retry when the slot is missing', async () => {
    const { service, generateResponse } = createAIService();
    const handler = createChatIntentHandler(() => service);

    const response = await handler.handle(chatIntentInput());

    expect(generateResponse).not.toHaveBeenCalled();
    expect(speechText(response)).toBe('No entendí tu mensaje. Por favor, intenta nuevamente.');
  });

  it('asks the user to retry when the slot is blank', async () => {
    const { service, generateResponse } = createAIService();
    const handler = createChatIntentHandler(() => service);

    const response = await handler.handle(chatIntentInput('   '));

    expect(generateResponse).not.toHaveBeenCalled();
    expect(speechText(response)).toBe('No entendí tu mensaje. Por favor, intenta nuevamente.');
  });

  it('propagates application failures so the error handler can respond', async () => {
    const failure = new Error('boom');
    const handler = createChatIntentHandler(
      () =>
        ({
          generateResponse: vi.fn(async () => {
            throw failure;
          }),
        }) as unknown as AIService,
    );

    await expect(handler.handle(chatIntentInput('hola'))).rejects.toBe(failure);
  });
});
