# Engineering Guidelines

These guidelines preserve the project's architectural boundaries and keep changes easy to review.

## Single Responsibility

Each class has one clearly defined responsibility. Keep methods focused, prefer small collaborators over broad utility classes, and avoid combining orchestration, provider I/O, and presentation concerns.

## Small Pull Requests

Each User Story should produce one focused pull request with one clear objective. Include only changes necessary for that objective. Avoid opportunistic refactoring, renaming, or reorganization while implementing an unrelated story.

## Branch Workflow

Before implementing a User Story, create and switch to a dedicated branch named `feature/us-XXX`, where `XXX` is the story identifier. Create the branch from an up-to-date `development` branch unless the requester explicitly identifies a different base or target branch.

Do not reuse an unrelated feature branch. If the expected branch already exists, verify its base and working-tree status before making changes. Keep all implementation changes for the story on that branch.

## Layer Responsibilities

### Presentation

Presentation owns the CLI and future Alexa adapter. It translates user interaction into application calls and presents results. It does not construct prompts or call provider SDKs.

### Application

Application owns orchestration, prompt composition, and future conversation management. It depends on the provider-neutral `AIClient` contract, not on OpenAI-specific implementations.

### Infrastructure

Infrastructure owns OpenAI communication, logging, telemetry, configuration, and cost calculation. It implements external integrations and translates third-party exceptions. It must not contain business rules or depend on Application services.

## PromptBuilder

`PromptBuilder` owns prompt construction. It translates the application's provider-independent conversation model into the request content supplied to an AI client. It is the only location where prompts are composed; providers must receive prepared input.

`AssistantInstructions` provides the default instruction source used by `PromptBuilder`. Changes to assistant behavior belong there or in prompt composition, never in `OpenAIClient`.

## OpenAIClient

`OpenAIClient` is Infrastructure only. Its responsibilities are limited to the Responses API, structured technical logging, telemetry, error translation, and cost calculation.

It must never build prompts, define assistant behavior, contain business rules, or manage conversations.

## Conversation Model

Conversation belongs to Application. Its internal representation must remain provider-independent. When conversation context is introduced, `PromptBuilder` will translate it to the request shape required by the AI provider.

## Provider Independence

Application depends on `AIClient`; Infrastructure provides `OpenAIClient`. A future provider must be introduced by implementing the same contract, without changing application orchestration or prompt ownership.

## Logging

Use structured logs. Application logs business events; Infrastructure logs technical events. Do not log sensitive user content, credentials, or provider payloads in production unless an approved redaction policy exists.

## Telemetry

Telemetry belongs to Infrastructure and measures duration, provider-reported token usage, estimated cost, provider, and model. It must not expose provider implementation details to Application.

## Unit Tests

Unit tests run on Vitest and live in `tests/`, mirroring the `src/` layout with a `*.test.ts` suffix. Run `npm test` for the suite, `npm run test:coverage` for the coverage report, and `npm run typecheck` to type-check sources and tests together.

Test at the layer that owns the behavior: Application and Domain use fakes for the `AIClient` boundary; Infrastructure tests cover provider mappings, configuration validation, telemetry, and error translation; Presentation tests assert the responses and prompts produced for the user. Provider SDKs, the logger, and the terminal are replaced with doubles so tests never perform network or console I/O. Composition roots (`src/index*.ts`, `src/lambda.ts`, barrel files) and type-only modules are excluded from coverage.

## Future Evolution

Conversation memory, runtime tools, Alexa, and multiple AI providers are expected future capabilities. Add them through the established boundaries so they do not require an architectural redesign.
