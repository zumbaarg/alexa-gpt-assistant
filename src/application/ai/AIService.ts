import { ConversationSession } from '../conversation/index.js';
import type { AIClient } from '../../domain/interfaces/AIClient.js';
import { PromptBuilder } from './PromptBuilder.js';

/** Application entry point for generating assistant responses. */
export class AIService {
  public constructor(
    private readonly aiClient: AIClient,
    private readonly promptBuilder: PromptBuilder = new PromptBuilder(),
    private readonly conversationSession: ConversationSession = new ConversationSession(),
  ) {}

  public async generateResponse(prompt: string): Promise<string> {
    const preparedPrompt = this.promptBuilder.build(this.conversationSession.getMessages(), prompt);
    const response = await this.aiClient.ask(preparedPrompt);

    this.conversationSession.addMessage('user', prompt.trim());
    this.conversationSession.addMessage('assistant', response);

    return response;
  }
}
