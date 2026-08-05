import { describe, expect, it } from 'vitest';

import { createPlainTextResponse } from '../../../src/presentation/alexa/createPlainTextResponse.js';
import { createHandlerInputDouble, repromptText, speechText } from './handlerInputDouble.js';

describe('createPlainTextResponse', () => {
  it('emits plain-text output speech instead of SSML', () => {
    const response = createPlainTextResponse(createHandlerInputDouble(), 'hola <b>mundo</b>');

    expect(response.outputSpeech).toEqual({ type: 'PlainText', text: 'hola <b>mundo</b>' });
  });

  it('leaves the session decision to the SDK when there is no reprompt', () => {
    const response = createPlainTextResponse(createHandlerInputDouble(), 'hola');

    expect(response.reprompt).toBeUndefined();
    expect(response.shouldEndSession).toBeUndefined();
  });

  it('keeps the session open and adds a plain-text reprompt when one is given', () => {
    const response = createPlainTextResponse(createHandlerInputDouble(), 'hola', '¿qué querés saber?');

    expect(speechText(response)).toBe('hola');
    expect(repromptText(response)).toBe('¿qué querés saber?');
    expect(response.reprompt?.outputSpeech?.type).toBe('PlainText');
    expect(response.shouldEndSession).toBe(false);
  });
});
