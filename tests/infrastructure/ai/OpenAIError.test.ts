import { describe, expect, it } from 'vitest';

import { OpenAIError } from '../../../src/infrastructure/ai/errors/OpenAIError.js';

describe('OpenAIError', () => {
  it('is a named error', () => {
    const error = new OpenAIError('failed');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('OpenAIError');
    expect(error.message).toBe('failed');
  });

  it('leaves the status code undefined when it is not provided', () => {
    const error = new OpenAIError('failed');

    expect(error.statusCode).toBeUndefined();
    expect(error.cause).toBeUndefined();
  });

  it('keeps the status code and the cause when provided', () => {
    const cause = new Error('root cause');
    const error = new OpenAIError('failed', { statusCode: 429, cause });

    expect(error.statusCode).toBe(429);
    expect(error.cause).toBe(cause);
  });
});
