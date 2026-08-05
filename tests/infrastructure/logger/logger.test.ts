import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const instance = { info: vi.fn() };
  const transportInstance = { target: 'pino-pretty', on: vi.fn() };
  const pino = vi.fn((_options: unknown, _transport?: unknown) => instance);

  return {
    instance,
    transportInstance,
    pino: Object.assign(pino, {
      transport: vi.fn(() => transportInstance),
      stdTimeFunctions: { isoTime: () => ',"time":"now"' },
    }),
  };
});

vi.mock('pino', () => ({ default: mocks.pino }));

async function importLogger(): Promise<typeof import('../../../src/infrastructure/logger/logger.js')> {
  vi.resetModules();

  return import('../../../src/infrastructure/logger/logger.js');
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('logger', () => {
  it('configures level, environment, and ISO timestamps from config', async () => {
    vi.stubEnv('LOG_LEVEL', 'debug');
    vi.stubEnv('NODE_ENV', 'production');

    const { logger } = await importLogger();

    expect(logger).toBe(mocks.instance);
    expect(mocks.pino).toHaveBeenCalledWith(
      {
        level: 'debug',
        base: { environment: 'production' },
        timestamp: mocks.pino.stdTimeFunctions.isoTime,
      },
      undefined,
    );
  });

  it('does not use a pretty transport outside development', async () => {
    vi.stubEnv('NODE_ENV', 'test');

    await importLogger();

    expect(mocks.pino.transport).not.toHaveBeenCalled();
    expect(mocks.pino.mock.calls[0]?.[1]).toBeUndefined();
  });

  it('pretty-prints single-line, colorized logs in development', async () => {
    vi.stubEnv('NODE_ENV', 'development');

    await importLogger();

    expect(mocks.pino.transport).toHaveBeenCalledWith({
      target: 'pino-pretty',
      options: { colorize: true, translateTime: 'SYS:standard', singleLine: true },
    });
    expect(mocks.pino.mock.calls[0]?.[1]).toBe(mocks.transportInstance);
  });
});
