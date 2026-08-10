interface OpenAIErrorOptions extends ErrorOptions {
  statusCode?: number;
  code?: string;
  providerRequestId?: string;
}

/** A provider-independent error raised by the OpenAI infrastructure adapter. */
export class OpenAIError extends Error {
  public readonly statusCode?: number;
  public readonly code?: string;
  public readonly providerRequestId?: string;

  public constructor(message: string, options: OpenAIErrorOptions = {}) {
    super(message, options);
    this.name = 'OpenAIError';

    if (options.statusCode !== undefined) {
      this.statusCode = options.statusCode;
    }

    if (options.code !== undefined) {
      this.code = options.code;
    }

    if (options.providerRequestId !== undefined) {
      this.providerRequestId = options.providerRequestId;
    }
  }
}
