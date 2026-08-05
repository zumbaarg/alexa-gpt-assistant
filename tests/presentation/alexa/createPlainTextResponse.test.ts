import { describe, expect, it } from 'vitest';

import { createPlainTextResponse } from '../../../src/presentation/alexa/createPlainTextResponse.js';
import { createHandlerInputDouble, repromptText, speechText } from './handlerInputDouble.js';

describe('createPlainTextResponse', () => {
  it('emits plain-text output speech instead of SSML', () => {
    const response = createPlainTextResponse(createHandlerInputDouble(), 'hola <b>mundo</b>');

    expect(response.outputSpeech).toEqual({ type: 'PlainText', text: 'hola <b>mundo</b>' });
  });

  it('keeps the session open and reuses the message as reprompt by default', () => {
    const response = createPlainTextResponse(createHandlerInputDouble(), 'hola');

    expect(repromptText(response)).toBe('hola');
    expect(response.shouldEndSession).toBe(false);
  });

  it('keeps the session open and adds a plain-text reprompt when one is given', () => {
    const response = createPlainTextResponse(createHandlerInputDouble(), 'hola', '¿qué querés saber?');

    expect(speechText(response)).toBe('hola');
    expect(repromptText(response)).toBe('¿qué querés saber?');
    expect(response.reprompt?.outputSpeech?.type).toBe('PlainText');
    expect(response.shouldEndSession).toBe(false);
  });
});
