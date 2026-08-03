import { AIService } from './application/ai/index.js';
import { OpenAIClient } from './infrastructure/ai/index.js';
import { createAlexaSkillHandler } from './presentation/alexa/skill.js';

export const handler = createAlexaSkillHandler(new AIService(new OpenAIClient()));
