import { AIService } from './application/ai/index.js';
import { OpenAIClient } from './infrastructure/ai/index.js';
import { logger } from './infrastructure/logger/index.js';

const aiService = new AIService(new OpenAIClient());

try {
  logger.info({ event: 'application.started' }, 'Starting application');

  const response = await aiService.generateResponse('Tell me a joke about programming.');

  logger.info(
    { event: 'application.response.generated', responseLength: response.length },
    'OpenAI responded successfully',
  );
  logger.info({ event: 'application.ready' }, 'Application ready');
} catch (error: unknown) {
  logger.fatal({ err: error, event: 'application.failed' }, 'Application failed to start');
  process.exitCode = 1;
}
