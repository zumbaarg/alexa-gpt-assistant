import OpenAI from 'openai';
import { randomUUID } from 'node:crypto';

import type { AIClient } from '../../domain/interfaces/AIClient.js';
import { roundTo } from '../../shared/number/index.js';
import { trimToUndefined } from '../../shared/text/index.js';
import { config } from '../config/config.js';
import { logger } from '../logger/index.js';
import {
  AI_PROVIDER,
  CostCalculator,
  OPENAI_OPERATION,
  OPENAI_TELEMETRY_EVENT,
  type OpenAIRequestFailureTelemetry,
  type OpenAIRequestContext,
  type OpenAIRequestMetrics,
  type OpenAIRequestStartedTelemetry,
  type OpenAITelemetry,
} from '../telemetry/index.js';
import { OpenAIError } from './errors/OpenAIError.js';

interface OpenAIUsage {
  readonly input_tokens: number;
  readonly output_tokens: number;
  readonly total_tokens: number;
}

function translateOpenAIError(error: unknown): OpenAIError {
  if (error instanceof OpenAIError) {
    return error;
  }

  if (error instanceof OpenAI.APIError) {
    return new OpenAIError('OpenAI request failed.', {
      cause: error,
      ...(typeof error.status === 'number' ? { statusCode: error.status } : {}),
      ...(typeof error.code === 'string' ? { code: error.code } : {}),
      ...(typeof error.requestID === 'string' ? { providerRequestId: error.requestID } : {}),
    });
  }

  return new OpenAIError('OpenAI request failed.', { cause: error });
}

function durationInMilliseconds(startTime: bigint): number {
  const elapsedNanoseconds = process.hrtime.bigint() - startTime;
  const elapsedMilliseconds = Number(elapsedNanoseconds) / 1_000_000;

  return roundTo(elapsedMilliseconds, 1);
}

/** OpenAI-backed implementation of the domain's text-generation boundary. */
export class OpenAIClient implements AIClient {
  private readonly client: OpenAI;
  private readonly modelsWithoutPricing = new Set<string>();

  public constructor(private readonly costCalculator: CostCalculator = new CostCalculator()) {
    this.client = new OpenAI({ apiKey: config.OPENAI_API_KEY });
  }

  public async ask(preparedInput: string): Promise<string> {
    const input = trimToUndefined(preparedInput);

    if (input === undefined) {
      throw new OpenAIError('The AI prompt must not be empty.');
    }

    const requestId = randomUUID();
    const startedAt = process.hrtime.bigint();

    logger.info(this.createRequestStartedTelemetry(requestId), 'Starting OpenAI Responses API request');

    try {
      const response = await this.client.responses.create({
        model: config.OPENAI_MODEL,
        input,
        max_output_tokens: config.OPENAI_MAX_OUTPUT_TOKENS,
      });
      const output = response.output_text.trim();

      if (output.length === 0) {
        throw new OpenAIError('OpenAI returned an empty text response.');
      }

      const telemetry = this.createTelemetry(requestId, response.usage, startedAt);

      logger.info(telemetry, 'OpenAI Responses API request completed');

      return output;
    } catch (error: unknown) {
      const openAIError = translateOpenAIError(error);

      logger.error(
        this.createFailureTelemetry(requestId, startedAt, openAIError),
        'OpenAI Responses API request failed',
      );

      throw openAIError;
    }
  }

  private createTelemetry(
    requestId: string,
    usage: OpenAIUsage | undefined,
    startedAt: bigint,
  ): OpenAITelemetry {
    return {
      event: OPENAI_TELEMETRY_EVENT.REQUEST_COMPLETED,
      ...this.createRequestContext(requestId),
      metrics: this.createMetrics(usage, startedAt),
    };
  }

  private createRequestStartedTelemetry(requestId: string): OpenAIRequestStartedTelemetry {
    return {
      event: OPENAI_TELEMETRY_EVENT.REQUEST_STARTED,
      ...this.createRequestContext(requestId),
    };
  }

  private createFailureTelemetry(
    requestId: string,
    startedAt: bigint,
    error: OpenAIError,
  ): OpenAIRequestFailureTelemetry {
    return {
      event: OPENAI_TELEMETRY_EVENT.REQUEST_FAILED,
      ...this.createRequestContext(requestId),
      metrics: this.createMetrics(undefined, startedAt),
      errorType: error.name,
      errorMessage: error.message,
      ...(error.statusCode !== undefined ? { statusCode: error.statusCode } : {}),
      ...(error.code !== undefined ? { errorCode: error.code } : {}),
      ...(error.providerRequestId !== undefined ? { providerRequestId: error.providerRequestId } : {}),
      ...this.describeCause(error.cause),
    };
  }

  private describeCause(cause: unknown): { causeMessage?: string } {
    if (cause === undefined) {
      return {};
    }

    return { causeMessage: cause instanceof Error ? `${cause.name}: ${cause.message}` : String(cause) };
  }

  private createRequestContext(requestId: string): OpenAIRequestContext {
    return {
      requestId,
      provider: AI_PROVIDER.OPENAI,
      operation: OPENAI_OPERATION.RESPONSES_CREATE,
      model: config.OPENAI_MODEL,
    };
  }

  private createMetrics(
    usage: OpenAIUsage | undefined,
    startedAt: bigint,
  ): OpenAIRequestMetrics {
    if (usage === undefined) {
      return {
        durationMs: durationInMilliseconds(startedAt),
        inputTokens: null,
        outputTokens: null,
        totalTokens: null,
        estimatedCostUsd: null,
      };
    }

    const estimatedCostUsd = this.costCalculator.estimateCost(
      config.OPENAI_MODEL,
      usage.input_tokens,
      usage.output_tokens,
    );

    if (estimatedCostUsd === null) {
      this.warnAboutMissingPricing(config.OPENAI_MODEL);
    }

    return {
      durationMs: durationInMilliseconds(startedAt),
      inputTokens: usage.input_tokens,
      outputTokens: usage.output_tokens,
      totalTokens: usage.total_tokens,
      estimatedCostUsd,
    };
  }

  private warnAboutMissingPricing(model: string): void {
    if (this.modelsWithoutPricing.has(model)) {
      return;
    }

    this.modelsWithoutPricing.add(model);
    logger.warn(
      { event: OPENAI_TELEMETRY_EVENT.PRICING_MISSING, provider: AI_PROVIDER.OPENAI, model },
      'No pricing configured for model; estimated cost is unavailable',
    );
  }
}
