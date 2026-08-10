import type { RequestEnvelope, ResponseEnvelope } from 'ask-sdk-model';
import { describe, expect, it, vi } from 'vitest';

import type { AIService } from '../../../src/application/ai/AIService.js';
import { createAlexaSkillHandler } from '../../../src/presentation/alexa/skill.js';

function createRequestEnvelope(request: Record<string, unknown>): RequestEnvelope {
  return {
    version: '1.0',
    session: {
      new: true,
      sessionId: 'session-id',
      application: { applicationId: 'application-id' },
      user: { userId: 'user-id' },
    },
    context: {
      System: {
        application: { applicationId: 'application-id' },
        user: { userId: 'user-id' },
        apiEndpoint: 'https://api.amazonalexa.com',
      },
    },
    request,
  } as unknown as RequestEnvelope;
}

async function invoke(
  aiService: AIService,
  request: Record<string, unknown>,
): Promise<ResponseEnvelope> {
  const handler = createAlexaSkillHandler({
    skillId: 'application-id',
    createAIService: () => aiService,
  });

  return new Promise((resolve, reject) => {
    handler(createRequestEnvelope(request), {} as never, (error, response) => {
      if (error !== null || response === undefined) {
        reject(error ?? new Error('No response returned by the skill handler.'));

        return;
      }

      resolve(response);
    });
  });
}

function outputText(responseEnvelope: ResponseEnvelope): string | undefined {
  return (responseEnvelope.response.outputSpeech as { text?: string } | undefined)?.text;
}

describe('createAlexaSkillHandler', () => {
  const aiService = (response = 'respuesta'): AIService =>
    ({ generateResponse: vi.fn(async () => response) }) as unknown as AIService;

  it('routes LaunchRequest to the welcome message', async () => {
    const responseEnvelope = await invoke(aiService(), { type: 'LaunchRequest', requestId: 'r1' });

    expect(outputText(responseEnvelope)).toBe('Hola. Estoy lista para conversar.');
  });

  it('routes ChatIntent to the application layer', async () => {
    const responseEnvelope = await invoke(aiService('la respuesta'), {
      type: 'IntentRequest',
      requestId: 'r2',
      intent: {
        name: 'ChatIntent',
        slots: { message: { name: 'message', value: 'hola', confirmationStatus: 'NONE' } },
      },
    });

    expect(outputText(responseEnvelope)).toBe('la respuesta');
  });

  it('routes SessionEndedRequest to a silent response', async () => {
    const responseEnvelope = await invoke(aiService(), {
      type: 'SessionEndedRequest',
      requestId: 'r3',
      reason: 'USER_INITIATED',
    });

    expect(responseEnvelope.response.outputSpeech).toBeUndefined();
  });

  it('answers with the error message when the application fails', async () => {
    const failing = {
      generateResponse: vi.fn(async () => {
        throw new Error('boom');
      }),
    } as unknown as AIService;

    const responseEnvelope = await invoke(failing, {
      type: 'IntentRequest',
      requestId: 'r4',
      intent: {
        name: 'ChatIntent',
        slots: { message: { name: 'message', value: 'hola', confirmationStatus: 'NONE' } },
      },
    });

    expect(outputText(responseEnvelope)).toBe('Lo siento, ocurrió un error. Por favor, intenta nuevamente.');
  });

  it('answers with the error message for an unhandled request type', async () => {
    const responseEnvelope = await invoke(aiService(), {
      type: 'IntentRequest',
      requestId: 'r5',
      intent: { name: 'AMAZON.HelpIntent' },
    });

    expect(outputText(responseEnvelope)).toBe('Lo siento, ocurrió un error. Por favor, intenta nuevamente.');
  });
});
