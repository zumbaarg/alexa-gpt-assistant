import { afterEach, describe, expect, it, vi } from 'vitest';

const CONFIG_MODULE = '../../../src/infrastructure/config/config.js';

async function importConfig(): Promise<typeof import('../../../src/infrastructure/config/config.js')> {
  vi.resetModules();

  return import(CONFIG_MODULE);
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('config', () => {
  it('exposes the validated environment', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'configured-key');
    vi.stubEnv('OPENAI_MODEL', 'gpt-test');

    const { config } = await importConfig();

    expect(config.OPENAI_API_KEY).toBe('configured-key');
    expect(config.OPENAI_MODEL).toBe('gpt-test');
  });

  it('freezes the configuration to prevent runtime mutation', async () => {
    const { config } = await importConfig();

    expect(Object.isFrozen(config)).toBe(true);
    expect(() => {
      (config as { OPENAI_MODEL: string }).OPENAI_MODEL = 'mutated';
    }).toThrow(TypeError);
  });

  it('fails fast with a readable report when the environment is invalid', async () => {
    vi.stubEnv('OPENAI_API_KEY', '');

    await expect(importConfig()).rejects.toThrow(
      /Invalid application configuration:\n\s+- OPENAI_API_KEY: /,
    );
  });
});
