import { beforeEach, describe, expect, it, vi } from 'vitest';

import { OpenAIClient } from '../../../src/infrastructure/ai/OpenAIClient.js';
import { OpenAIError } from '../../../src/infrastructure/ai/errors/OpenAIError.js';
import type { CostCalculator } from '../../../src/infrastructure/telemetry/CostCalculator.js';

const mocks = vi.hoisted(() => {
  class MockAPIError extends Error {
    public constructor(public readonly status: number | undefined) {
      super('provider failure');
      this.name = 'APIError';
    }
  }

  return {
    create: vi.fn(),
    constructorOptions: vi.fn(),
    MockAPIError,
    loggerInfo: vi.fn(),
    loggerError: vi.fn(),
  };
});

vi.mock('openai', () => {
  class MockOpenAI {
    public static readonly APIError = mocks.MockAPIError;
    public readonly responses = { create: mocks.create };

    public constructor(options: unknown) {
      mocks.constructorOptions(options);
    }
  }

  return { default: MockOpenAI };
});

vi.mock('../../../src/infrastructure/logger/index.js', () => ({
  logger: { info: mocks.loggerInfo, error: mocks.loggerError },
}));

interface Telemetry {
  readonly event: string;
  readonly requestId: string;
  readonly provider: string;
  readonly operation: string;
  readonly model: string;
  readonly metrics?: {
    readonly durationMs: number;
    readonly inputTokens: number | null;
    readonly outputTokens: number | null;
    readonly totalTokens: number | null;
    readonly estimatedCostUsd: number | null;
  };
  readonly errorType?: string;
  readonly errorMessage?: string;
}

function loggedTelemetry(mock: typeof mocks.loggerInfo, callIndex = 0): Telemetry {
  return mock.mock.calls[callIndex]?.[0] as Telemetry;
}

function createCostCalculator(estimate: number | null = 0.25): CostCalculator & {
  estimateCost: ReturnType<typeof vi.fn>;
} {
  return { estimateCost: vi.fn(() => estimate) } as unknown as CostCalculator & {
    estimateCost: ReturnType<typeof vi.fn>;
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('OpenAIClient', () => {
  it('configures the provider SDK with the API key from config', () => {
    new OpenAIClient();

    expect(mocks.constructorOptions).toHaveBeenCalledWith({ apiKey: 'test-api-key' });
  });

  it('rejects a blank prompt without calling the provider', async () => {
    const client = new OpenAIClient();

    await expect(client.ask('   ')).rejects.toThrow(
      new OpenAIError('The AI prompt must not be empty.'),
    );
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('sends the trimmed prompt with the configured model and returns the trimmed output', async () => {
    mocks.create.mockResolvedValue({ output_text: '  respuesta  ' });
    const client = new OpenAIClient(createCostCalculator());

    await expect(client.ask('  hola  ')).resolves.toBe('respuesta');
    expect(mocks.create).toHaveBeenCalledWith({ model: 'gpt-5.5', input: 'hola', max_output_tokens: 512 });
  });

  it('logs start and completion telemetry sharing one request id', async () => {
    mocks.create.mockResolvedValue({
      output_text: 'respuesta',
      usage: { input_tokens: 10, output_tokens: 20, total_tokens: 30 },
    });
    const costCalculator = createCostCalculator(0.25);
    const client = new OpenAIClient(costCalculator);

    await client.ask('hola');

    const started = loggedTelemetry(mocks.loggerInfo, 0);
    const completed = loggedTelemetry(mocks.loggerInfo, 1);

    expect(started.event).toBe('openai.request.started');
    expect(started.provider).toBe('openai');
    expect(started.operation).toBe('responses.create');
    expect(started.model).toBe('gpt-5.5');
    expect(completed.event).toBe('openai.request.completed');
    expect(completed.requestId).toBe(started.requestId);
    expect(completed.metrics).toEqual({
      durationMs: expect.any(Number),
      inputTokens: 10,
      outputTokens: 20,
      totalTokens: 30,
      estimatedCostUsd: 0.25,
    });
    expect(costCalculator.estimateCost).toHaveBeenCalledWith('gpt-5.5', 10, 20);
  });

  it('reports null metrics when the provider omits usage', async () => {
    mocks.create.mockResolvedValue({ output_text: 'respuesta' });
    const costCalculator = createCostCalculator();

    await new OpenAIClient(costCalculator).ask('hola');

    expect(loggedTelemetry(mocks.loggerInfo, 1).metrics).toEqual({
      durationMs: expect.any(Number),
      inputTokens: null,
      outputTokens: null,
      totalTokens: null,
      estimatedCostUsd: null,
    });
    expect(costCalculator.estimateCost).not.toHaveBeenCalled();
  });

  it('fails when the provider returns blank text', async () => {
    mocks.create.mockResolvedValue({ output_text: '   ' });

    await expect(new OpenAIClient().ask('hola')).rejects.toThrow(
      'OpenAI returned an empty text response.',
    );
  });

  it('translates provider API errors into OpenAIError with the status code', async () => {
    const apiError = new mocks.MockAPIError(429);
    mocks.create.mockRejectedValue(apiError);

    const error = await new OpenAIClient().ask('hola').catch((thrown: unknown) => thrown);

    expect(error).toBeInstanceOf(OpenAIError);
    expect(error).toMatchObject({ message: 'OpenAI request failed.', statusCode: 429, cause: apiError });
  });

  it('translates provider API errors without a status code', async () => {
    mocks.create.mockRejectedValue(new mocks.MockAPIError(undefined));

    const error = (await new OpenAIClient().ask('hola').catch((thrown: unknown) => thrown)) as OpenAIError;

    expect(error).toBeInstanceOf(OpenAIError);
    expect(error.statusCode).toBeUndefined();
  });

  it('wraps unknown failures', async () => {
    const cause = new Error('socket hang up');
    mocks.create.mockRejectedValue(cause);

    const error = (await new OpenAIClient().ask('hola').catch((thrown: unknown) => thrown)) as OpenAIError;

    expect(error).toBeInstanceOf(OpenAIError);
    expect(error.cause).toBe(cause);
    expect(error.statusCode).toBeUndefined();
  });

  it('logs failure telemetry with the error type and message', async () => {
    mocks.create.mockRejectedValue(new mocks.MockAPIError(500));

    await new OpenAIClient().ask('hola').catch(() => undefined);

    const failure = loggedTelemetry(mocks.loggerError);

    expect(failure.event).toBe('openai.request.failed');
    expect(failure.errorType).toBe('OpenAIError');
    expect(failure.errorMessage).toBe('OpenAI request failed.');
    expect(failure.metrics).toEqual({
      durationMs: expect.any(Number),
      inputTokens: null,
      outputTokens: null,
      totalTokens: null,
      estimatedCostUsd: null,
    });
  });
});
