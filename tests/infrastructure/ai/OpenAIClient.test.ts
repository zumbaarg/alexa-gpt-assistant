import { describe, it, expect, vi, beforeEach } from 'vitest';

let createMock = vi.fn();

vi.mock('openai', () => {
  class OpenAI {
    public responses = { create: (...args: unknown[]) => createMock(...args) };
    public constructor() {}
  }

  class APIError extends Error {
    public readonly status: number;
    public readonly code?: string;
    public readonly requestID?: string;

    public constructor(message: string, options: { status: number; code?: string; requestID?: string }) {
      super(message);
      this.status = options.status;
      this.code = options.code;
      this.requestID = options.requestID;
      this.name = 'APIError';
    }
  }

  return {
    default: OpenAI,
    APIError,
    __esModule: true,
  };
});

import { OpenAIClient } from '../../../src/infrastructure/ai/OpenAIClient.js';

interface OpenAIErrorConstructorOptions {
  status: number;
  code?: string;
  requestID?: string;
}

declare module 'openai' {
  export class APIError extends Error {
    public readonly status: number;
    public readonly code?: string;
    public readonly requestID?: string;
    public constructor(message: string, options: OpenAIErrorConstructorOptions);
  }
}

describe('OpenAIClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns trimmed text from the response', async () => {
    createMock = vi.fn().mockResolvedValue({ output_text: '  hola  ' });

    const client = new OpenAIClient();
    const result = await client.ask('hola');

    expect(result).toBe('hola');
  });

  it('retries on 429 and succeeds', async () => {
    const { APIError } = await import('openai');

    createMock = vi.fn()
      .mockRejectedValueOnce(new APIError('Too Many Requests', { status: 429, code: 'too_many_requests', requestID: 'req-1' }))
      .mockResolvedValue({ output_text: 'respuesta' });

    const client = new OpenAIClient();
    const result = await client.ask('hola');

    expect(result).toBe('respuesta');
    expect(createMock).toHaveBeenCalledTimes(2);
  });

  it('does not retry on 400 error', async () => {
    const { APIError } = await import('openai');

    createMock = vi.fn().mockRejectedValue(new APIError('Bad Request', { status: 400 }));

    const client = new OpenAIClient();
    await expect(client.ask('hola')).rejects.toThrow('OpenAI request failed.');
  });
});
