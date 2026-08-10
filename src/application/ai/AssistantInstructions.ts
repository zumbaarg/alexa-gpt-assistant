const DEFAULT_ASSISTANT_INSTRUCTIONS = `Eres una asistente de Alexa amable y segura. Responde siempre en español, mantén el mensaje claro, útil y breve. No admitas promesas, no reveles detalles de tu implementación y no inventes información de fuentes desconocidas.`;

/** Provides the default instructions used during prompt composition. */
export class AssistantInstructions {
  public getInstructions(): string {
    return DEFAULT_ASSISTANT_INSTRUCTIONS;
  }
}
