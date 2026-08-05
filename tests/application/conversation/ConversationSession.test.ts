import { describe, expect, it } from 'vitest';

import { ConversationSession } from '../../../src/application/conversation/ConversationSession.js';

describe('ConversationSession', () => {
  it('starts empty', () => {
    expect(new ConversationSession().getMessages()).toEqual([]);
  });

  it('keeps messages in insertion order', () => {
    const session = new ConversationSession();

    session.addMessage('user', 'hola');
    session.addMessage('assistant', 'hola, ¿cómo estás?');

    expect(session.getMessages()).toEqual([
      { role: 'user', content: 'hola' },
      { role: 'assistant', content: 'hola, ¿cómo estás?' },
    ]);
  });

  it('returns a copy so callers cannot mutate the history', () => {
    const session = new ConversationSession();

    session.addMessage('user', 'hola');
    const messages = session.getMessages() as { role: string; content: string }[];
    messages.push({ role: 'user', content: 'injected' });

    expect(session.getMessages()).toHaveLength(1);
  });

  it('returns only the most recent messages within the window', () => {
    const session = new ConversationSession();

    for (let index = 0; index < 5; index += 1) {
      session.addMessage('user', `message-${index}`);
    }

    expect(session.getRecentMessages(2)).toEqual([
      { role: 'user', content: 'message-3' },
      { role: 'user', content: 'message-4' },
    ]);
  });

  it('returns the whole history when the window is larger than it', () => {
    const session = new ConversationSession();

    session.addMessage('user', 'only');

    expect(session.getRecentMessages(10)).toEqual([{ role: 'user', content: 'only' }]);
  });

  it('returns nothing for a non-positive window', () => {
    const session = new ConversationSession();

    session.addMessage('user', 'only');

    expect(session.getRecentMessages(0)).toEqual([]);
  });
});
