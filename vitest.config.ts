import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    env: {
      NODE_ENV: 'test',
      OPENAI_API_KEY: 'test-api-key',
      OPENAI_MODEL: 'gpt-5.5',
      LOG_LEVEL: 'silent',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: [
        // Composition roots, manual harnesses, and type-only modules.
        'src/index.ts',
        'src/index.chat.ts',
        'src/index.alexa.test.ts',
        'src/lambda.ts',
        'src/**/index.ts',
        'src/domain/interfaces/AIClient.ts',
        'src/application/conversation/ConversationMessage.ts',
      ],
      thresholds: {
        statements: 95,
        branches: 90,
        functions: 95,
        lines: 95,
      },
    },
  },
});
