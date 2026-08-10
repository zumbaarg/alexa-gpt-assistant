import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

import { AIService } from '../../application/ai/index.js';
import { OpenAIError } from '../../infrastructure/ai/index.js';
import { logger } from '../../infrastructure/logger/index.js';

const EXIT_COMMANDS = new Set(['exit', 'salir']);
const PROMPT = 'Alexa > ';

/** Terminal adapter that simulates the conversational Alexa experience. */
export class TerminalAlexaSimulator {
  public constructor(private readonly aiService: AIService) {}

  public async start(): Promise<void> {
    const terminal = createInterface({
      input: stdin as unknown as NodeJS.ReadableStream,
      output: stdout as unknown as NodeJS.WritableStream,
    });
    let interrupted = false;
    let activeQuestion: AbortController | undefined;

    const handleInterrupt = (): void => {
      interrupted = true;
      activeQuestion?.abort();
    };

    process.once('SIGINT', handleInterrupt);
    this.displayWelcomeBanner();
    logger.info({ event: 'cli.chat.started' }, 'Terminal Alexa simulator started');

    try {
      while (!interrupted) {
        activeQuestion = new AbortController();
        const input = await this.readInput(terminal, activeQuestion);
        activeQuestion = undefined;

        if (input === undefined || this.isExitCommand(input)) {
          break;
        }

        if (input.trim().length === 0) {
          continue;
        }

        await this.respondTo(input);
      }
    } finally {
      terminal.close();
      process.off('SIGINT', handleInterrupt);
      stdout.write('\nHasta luego.\n');
      logger.info({ event: 'cli.chat.stopped' }, 'Terminal Alexa simulator stopped');
    }
  }

  private displayWelcomeBanner(): void {
    stdout.write('\nAlexa GPT Simulator\nEscribe "exit" o "salir" para terminar.\n\n');
  }

  private async readInput(
    terminal: ReturnType<typeof createInterface>,
    controller: AbortController,
  ): Promise<string | undefined> {
    try {
      return await terminal.question(PROMPT, { signal: controller.signal });
    } catch (error: unknown) {
      if (controller.signal.aborted && error instanceof Error && error.name === 'AbortError') {
        return undefined;
      }

      throw error;
    }
  }

  private isExitCommand(input: string): boolean {
    return EXIT_COMMANDS.has(input.trim().toLowerCase());
  }

  private async respondTo(input: string): Promise<void> {
    try {
      const response = await this.aiService.generateResponse(input);

      stdout.write(`\n${response}\n\n`);
    } catch (error: unknown) {
      logger.error({ err: error, event: 'cli.chat.response.failed' }, 'Unable to generate assistant response');

      if (!(error instanceof OpenAIError)) {
        throw error;
      }

      stdout.write('\nNo pude generar una respuesta. Intenta nuevamente.\n\n');
    }
  }
}
