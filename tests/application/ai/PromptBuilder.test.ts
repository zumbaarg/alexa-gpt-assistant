import { describe, expect, it } from 'vitest';

import { AssistantInstructions } from '../../../src/application/ai/AssistantInstructions.js';
import { PromptBuilder } from '../../../src/application/ai/PromptBuilder.js';
import { ConversationSession } from '../../../src/application/conversation/ConversationSession.js';

class StubAssistantInstructions extends AssistantInstructions {
  public constructor(private readonly instructions: string) {
    super();
  }

  public override getInstructions(): string {
    return this.instructions;
  }
}

describe('PromptBuilder', () => {
  it('returns the untouched prompt when there are no instructions and no history', () => {
    const builder = new PromptBuilder();

    expect(builder.build(new ConversationSession(), '  hola  ')).toBe('  hola  ');
  });

  it('returns the untouched prompt when it is blank, even with history', () => {
    const session = new ConversationSession();
    session.addMessage('user', 'hola');
    const builder = new PromptBuilder(new StubAssistantInstructions('Be brief.'));

    expect(builder.build(session, '   ')).toBe('   ');
  });

  it('prepends the assistant instructions to the trimmed prompt', () => {
    const builder = new PromptBuilder(new StubAssistantInstructions('Be brief.'));

    expect(builder.build(new ConversationSession(), ' hola ')).toBe('Be brief.\n\nUser: hola');
  });

  it('labels each history message by speaker', () => {
    const session = new ConversationSession();
    session.addMessage('user', 'hola');
    session.addMessage('assistant', 'hola, ¿qué tal?');
    const builder = new PromptBuilder();

    expect(builder.build(session, '¿qué hora es?')).toBe(
      'User: hola\n\nAssistant: hola, ¿qué tal?\n\nUser: ¿qué hora es?',
    );
  });

  it('only includes the configured number of history messages', () => {
    const session = new ConversationSession();
    session.addMessage('user', 'first');
    session.addMessage('assistant', 'second');
    session.addMessage('user', 'third');
    const builder = new PromptBuilder(new AssistantInstructions(), 1);

    expect(builder.build(session, 'now')).toBe('User: third\n\nUser: now');
  });
});
