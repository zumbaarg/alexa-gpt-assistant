# Alexa GPT

## Arquitectura

Proyecto basado en Clean Architecture con capas:
- `domain`
- `application`
- `infrastructure`
- `presentation`

## Variables de entorno

- `NODE_ENV`: `development`, `test` o `production`
- `OPENAI_API_KEY`: clave de OpenAI
- `OPENAI_MODEL`: modelo de OpenAI (por defecto `gpt-5.5`)
- `OPENAI_MAX_OUTPUT_TOKENS`: tokens máximos devueltos por OpenAI
- `OPENAI_TIMEOUT_MS`: timeout en milisegundos para OpenAI
- `ALEXA_SKILL_ID`: identificador de Alexa Skill
- `LOG_LEVEL`: nivel de log `fatal|error|warn|info|debug|trace|silent`

## Ejecución local

- `npm run dev`
- `npm run chat`

## Tests

- `npm run test`
- `npm run test:watch`
- `npm run coverage`

## Build

- `npm run build`
- `npm run package:lambda`

## CI

El pipeline de GitHub Actions ejecuta:
1. `npm ci`
2. `npm run lint`
3. `npm run test`
4. `npm run build`

## Troubleshooting

- Verifica que `ALEXA_SKILL_ID` esté presente.
- Revisa que `OPENAI_API_KEY` sea válida.
- Si `npm run lint` falla, corrige los problemas de TypeScript/ESLint.
