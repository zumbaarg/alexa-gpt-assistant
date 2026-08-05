import { describe, expect, it } from 'vitest';

import { environmentSchema } from '../../../src/infrastructure/config/schema.js';

describe('environmentSchema', () => {
  it('applies defaults when optional variables are absent', () => {
    const result = environmentSchema.parse({ OPENAI_API_KEY: 'key' });

    expect(result).toEqual({
      NODE_ENV: 'development',
      OPENAI_API_KEY: 'key',
      OPENAI_MODEL: 'gpt-5.5',
      OPENAI_MAX_OUTPUT_TOKENS: 512,
      LOG_LEVEL: 'info',
    });
  });

  it('trims string values', () => {
    const result = environmentSchema.parse({ OPENAI_API_KEY: '  key  ', OPENAI_MODEL: '  gpt-test  ' });

    expect(result.OPENAI_API_KEY).toBe('key');
    expect(result.OPENAI_MODEL).toBe('gpt-test');
  });

  it('ignores unknown variables', () => {
    const result = environmentSchema.parse({ OPENAI_API_KEY: 'key', UNRELATED: 'value' });

    expect(result).not.toHaveProperty('UNRELATED');
  });

  it('rejects a missing API key', () => {
    const result = environmentSchema.safeParse({});

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['OPENAI_API_KEY']);
  });

  it('rejects a blank API key', () => {
    const result = environmentSchema.safeParse({ OPENAI_API_KEY: '   ' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('OPENAI_API_KEY must not be empty.');
  });

  it('rejects a blank model', () => {
    expect(environmentSchema.safeParse({ OPENAI_API_KEY: 'key', OPENAI_MODEL: '  ' }).success).toBe(false);
  });

  it.each(['development', 'test', 'production'])('accepts NODE_ENV=%s', (nodeEnv) => {
    expect(environmentSchema.safeParse({ OPENAI_API_KEY: 'key', NODE_ENV: nodeEnv }).success).toBe(true);
  });

  it('rejects an unsupported NODE_ENV', () => {
    expect(environmentSchema.safeParse({ OPENAI_API_KEY: 'key', NODE_ENV: 'staging' }).success).toBe(false);
  });

  it('rejects an unsupported LOG_LEVEL', () => {
    expect(environmentSchema.safeParse({ OPENAI_API_KEY: 'key', LOG_LEVEL: 'verbose' }).success).toBe(false);
  });
});
