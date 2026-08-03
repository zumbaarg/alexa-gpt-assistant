import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { stdout } from 'node:process';

import type { RequestEnvelope, ResponseEnvelope } from 'ask-sdk-model';

import { handler } from './lambda.js';

const DEFAULT_EVENT_NAME = 'launch-request';
const EVENTS_DIRECTORY = resolve('tests', 'alexa', 'events');

async function loadEvent(eventName: string): Promise<RequestEnvelope> {
  if (!/^[a-z0-9-]+$/i.test(eventName)) {
    throw new Error('The event name may contain only letters, numbers, and hyphens.');
  }

  const eventPath = resolve(EVENTS_DIRECTORY, `${eventName}.json`);
  const eventContents = await readFile(eventPath, 'utf8');

  return JSON.parse(eventContents) as RequestEnvelope;
}

function invokeLambda(event: RequestEnvelope): Promise<ResponseEnvelope> {
  return new Promise((resolveResponse, rejectResponse) => {
    handler(event, {}, (error, response) => {
      if (error !== null) {
        rejectResponse(error);
        return;
      }

      if (response === undefined) {
        rejectResponse(new Error('The Alexa Lambda handler completed without a response.'));
        return;
      }

      resolveResponse(response as ResponseEnvelope);
    });
  });
}

function getSpeech(response: ResponseEnvelope): string {
  const outputSpeech = response.response?.outputSpeech;

  if (outputSpeech === undefined) {
    return '(no speech returned)';
  }

  return outputSpeech.type === 'SSML' ? outputSpeech.ssml : outputSpeech.text;
}

function printJson(title: string, value: unknown): void {
  stdout.write(`\n${title}\n${JSON.stringify(value, null, 2)}\n`);
}

const eventName = process.argv[2] ?? DEFAULT_EVENT_NAME;
const event = await loadEvent(eventName);

printJson('Alexa request:', event);

try {
  const response = await invokeLambda(event);

  printJson('Alexa response:', response);
  stdout.write(`\nSpeech:\n${getSpeech(response)}\n`);
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : 'Unknown error';

  stdout.write(`\nAlexa test failed: ${message}\n`);
  process.exitCode = 1;
}
