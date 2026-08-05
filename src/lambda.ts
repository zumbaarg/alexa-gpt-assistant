import { AIService } from './application/ai/index.js';
import { OpenAIClient } from './infrastructure/ai/index.js';
import { config } from './infrastructure/config/config.js';
import { createAlexaSkillHandler } from './presentation/alexa/skill.js';

const skillId = config.ALEXA_SKILL_ID;

if (skillId === undefined) {
  throw new Error('ALEXA_SKILL_ID must be configured so the skill can verify incoming Alexa requests.');
}

const aiClient = new OpenAIClient();

export const handler = createAlexaSkillHandler({
  skillId,
  createAIService: (conversationSession) => new AIService(aiClient, undefined, conversationSession),
});
