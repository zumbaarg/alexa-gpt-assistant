import { describe, it, expect } from 'vitest';
import { ConversationSession } from '../../../src/application/conversation/ConversationSession.js';

describe('ConversationSession', () => {
  it('limits history to the configured maximum', () => {
    const session = new ConversationSession();

    for (let i = 0; i < 12; i++) {
      session.addMessage('user', `msg ${i}`);
      session.addMessage('assistant', `resp ${i}`);
    }

    const messages = session.getMessages();
    // MAX_HISTORY_MESSAGES is 8 -> should keep 8 most recent messages
    expect(messages.length).toBeLessThanOrEqual(8);
  });
});
