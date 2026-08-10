import { describe, expect, it, vi } from 'vitest';

import { AIService } from '../../../src/application/ai/AIService.js';
import { PromptBuilder } from '../../../src/application/ai/PromptBuilder.js';
import { ConversationSession } from '../../../src/application/conversation/ConversationSession.js';
import type { AIClient } from '../../../src/domain/interfaces/AIClient.js';

function createClient(response = 'respuesta'): AIClient & { ask: ReturnType<typeof vi.fn> } {
  return { ask: vi.fn(async () => response) };
}

describe('AIService', () => {
  it('sends the prepared prompt to the AI client and returns its response', async () => {
    const client = createClient('la respuesta');
    const service = new AIService(client, new PromptBuilder(), new ConversationSession());

    await expect(service.generateResponse(' hola ')).resolves.toBe('la respuesta');
    expect(client.ask).toHaveBeenCalledWith(' hola ');
  });

  it('records the trimmed prompt and the response in the conversation', async () => {
    const session = new ConversationSession();
    const service = new AIService(createClient('hola humano'), new PromptBuilder(), session);

    await service.generateResponse('  hola  ');

    expect(session.getMessages()).toEqual([
      { role: 'user', content: 'hola' },
      { role: 'assistant', content: 'hola humano' },
    ]);
  });

  it('feeds previous turns back into the next prompt', async () => {
    const client = createClient('segunda respuesta');
    const session = new ConversationSession();
    session.addMessage('user', 'hola');
    session.addMessage('assistant', 'hola humano');
    const service = new AIService(client, new PromptBuilder(), session);

    await service.generateResponse('¿y ahora?');

    expect(client.ask).toHaveBeenCalledWith(
      'User: hola\n\nAssistant: hola humano\n\nUser: ¿y ahora?',
    );
  });

  it('does not record anything when the client fails', async () => {
    const failure = new Error('boom');
    const session = new ConversationSession();
    const service = new AIService(
      { ask: vi.fn(async () => { throw failure; }) },
      new PromptBuilder(),
      session,
    );

    await expect(service.generateResponse('hola')).rejects.toBe(failure);
    expect(session.getMessages()).toEqual([]);
  });

  it('uses default collaborators when none are provided', async () => {
    const client = createClient();
    const service = new AIService(client);

    await expect(service.generateResponse('hola')).resolves.toBe('respuesta');
    expect(client.ask).toHaveBeenCalledWith('hola');
  });
});
