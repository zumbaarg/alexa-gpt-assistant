import { describe, expect, it } from 'vitest';

import { CostCalculator, type ModelPricing } from '../../../src/infrastructure/telemetry/CostCalculator.js';

describe('CostCalculator', () => {
  it('estimates cost from the default pricing table', () => {
    const calculator = new CostCalculator();

    expect(calculator.estimateCost('gpt-5.5', 1_000_000, 1_000_000)).toBe(35);
  });

  it('returns null for models without pricing', () => {
    const calculator = new CostCalculator();

    expect(calculator.estimateCost('unknown-model', 1_000, 1_000)).toBeNull();
  });

  it('returns zero when no tokens were consumed', () => {
    const calculator = new CostCalculator();

    expect(calculator.estimateCost('gpt-5.5', 0, 0)).toBe(0);
  });

  it('rounds the estimated cost to six decimal places', () => {
    const pricing: Readonly<Record<string, ModelPricing>> = {
      'test-model': { inputPerMillionTokensUsd: 1, outputPerMillionTokensUsd: 1 },
    };
    const calculator = new CostCalculator(pricing);

    // 1 + 2 tokens at 1 USD per million rounds 0.000003 (exact) and keeps precision.
    expect(calculator.estimateCost('test-model', 1, 2)).toBe(0.000003);
    // 0.0000005 USD would need seven decimals, so it rounds up to the sixth.
    expect(calculator.estimateCost('test-model', 0, 0.5)).toBe(0.000001);
  });

  it('uses the injected pricing table instead of the default one', () => {
    const calculator = new CostCalculator({
      'gpt-5.5': { inputPerMillionTokensUsd: 100, outputPerMillionTokensUsd: 200 },
    });

    expect(calculator.estimateCost('gpt-5.5', 1_000_000, 500_000)).toBe(200);
  });
});
