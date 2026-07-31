import { AIService } from './application/ai/index.js';
import { OpenAIClient } from './infrastructure/ai/index.js';
import { logger } from './infrastructure/logger/index.js';
import { TerminalAlexaSimulator } from './presentation/cli/TerminalAlexaSimulator.js';

const simulator = new TerminalAlexaSimulator(new AIService(new OpenAIClient()));

try {
  await simulator.start();
} catch (error: unknown) {
  logger.fatal({ err: error, event: 'cli.chat.failed' }, 'Terminal Alexa simulator failed');
  process.exitCode = 1;
}
