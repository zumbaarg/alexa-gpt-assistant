import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AIService } from '../../../src/application/ai/AIService.js';
import { OpenAIError } from '../../../src/infrastructure/ai/index.js';
import { TerminalAlexaSimulator } from '../../../src/presentation/cli/TerminalAlexaSimulator.js';

const mocks = vi.hoisted(() => ({
  question: vi.fn(),
  close: vi.fn(),
  createInterface: vi.fn(),
  loggerInfo: vi.fn(),
  loggerError: vi.fn(),
}));

vi.mock('node:readline/promises', () => ({
  createInterface: mocks.createInterface,
}));

vi.mock('../../../src/infrastructure/logger/index.js', () => ({
  logger: { info: mocks.loggerInfo, error: mocks.loggerError },
}));

function answersWith(...answers: string[]): void {
  for (const answer of answers) {
    mocks.question.mockResolvedValueOnce(answer);
  }
}

function createAIService(response = 'respuesta'): {
  service: AIService;
  generateResponse: ReturnType<typeof vi.fn>;
} {
  const generateResponse = vi.fn(async () => response);

  return { service: { generateResponse } as unknown as AIService, generateResponse };
}

let written: string[];

beforeEach(() => {
  vi.clearAllMocks();
  written = [];
  mocks.createInterface.mockReturnValue({ question: mocks.question, close: mocks.close });
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk: unknown) => {
    written.push(String(chunk));

    return true;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('TerminalAlexaSimulator', () => {
  it.each(['exit', 'salir', 'EXIT', '  Salir  '])('stops on the exit command %j', async (command) => {
    answersWith(command);
    const { service, generateResponse } = createAIService();

    await new TerminalAlexaSimulator(service).start();

    expect(generateResponse).not.toHaveBeenCalled();
    expect(mocks.close).toHaveBeenCalledOnce();
    expect(written.join('')).toContain('Hasta luego.');
  });

  it('greets the user before reading input', async () => {
    answersWith('exit');

    await new TerminalAlexaSimulator(createAIService().service).start();

    expect(written[0]).toContain('Alexa GPT Simulator');
    expect(mocks.loggerInfo).toHaveBeenCalledWith(
      { event: 'cli.chat.started' },
      'Terminal Alexa simulator started',
    );
    expect(mocks.loggerInfo).toHaveBeenCalledWith(
      { event: 'cli.chat.stopped' },
      'Terminal Alexa simulator stopped',
    );
  });

  it('writes the assistant response for each prompt', async () => {
    answersWith('hola', '¿qué tal?', 'exit');
    const { service, generateResponse } = createAIService('la respuesta');

    await new TerminalAlexaSimulator(service).start();

    expect(generateResponse).toHaveBeenNthCalledWith(1, 'hola');
    expect(generateResponse).toHaveBeenNthCalledWith(2, '¿qué tal?');
    expect(written.filter((chunk) => chunk.includes('la respuesta'))).toHaveLength(2);
  });

  it('skips blank input without calling the application', async () => {
    answersWith('   ', 'exit');
    const { service, generateResponse } = createAIService();

    await new TerminalAlexaSimulator(service).start();

    expect(generateResponse).not.toHaveBeenCalled();
    expect(mocks.question).toHaveBeenCalledTimes(2);
  });

  it('reports a friendly message and logs when the application fails', async () => {
    answersWith('hola', 'exit');
    const failure = new OpenAIError('boom');
    const service = {
      generateResponse: vi.fn(async () => {
        throw failure;
      }),
    } as unknown as AIService;

    await new TerminalAlexaSimulator(service).start();

    expect(written.join('')).toContain('No pude generar una respuesta. Intenta nuevamente.');
    expect(mocks.loggerError).toHaveBeenCalledWith(
      { err: failure, event: 'cli.chat.response.failed' },
      'Unable to generate assistant response',
    );
  });

  it('closes the terminal when reading input fails', async () => {
    const failure = new Error('stdin closed');
    mocks.question.mockRejectedValueOnce(failure);

    await expect(new TerminalAlexaSimulator(createAIService().service).start()).rejects.toBe(failure);
    expect(mocks.close).toHaveBeenCalledOnce();
  });

  it('removes its SIGINT listener when it stops', async () => {
    answersWith('exit');
    const before = process.listenerCount('SIGINT');

    await new TerminalAlexaSimulator(createAIService().service).start();

    expect(process.listenerCount('SIGINT')).toBe(before);
  });
});
