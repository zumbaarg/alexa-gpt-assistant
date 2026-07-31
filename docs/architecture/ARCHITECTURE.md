# Architecture

## Overview

alexa-gpt is a TypeScript assistant designed to grow from the current terminal simulator into an Alexa experience. The project uses a simplified Clean Architecture so delivery channels and AI providers can evolve without moving business orchestration into external adapters.

## High-Level Architecture

```text
Presentation
    ↓
Application
    ↓
AIClient contract
    ↓
Infrastructure
```

At runtime, Presentation sends a user request to Application. Application prepares it and invokes the provider-neutral `AIClient` contract. Infrastructure supplies the concrete implementation and performs external I/O.

The composition root is the only place that knows concrete implementations. It wires `OpenAIClient` into `AIService`.

## Layers

### Presentation

Presentation adapts an external interaction to the application API and renders the resulting response. It owns terminal input/output today and will own the Alexa adapter in the future.

It does not compose prompts, call the OpenAI SDK, or contain AI-provider behavior.

### Application

Application orchestrates the assistant use case without knowing the OpenAI SDK, logging implementation, telemetry implementation, or transport protocol.

`AIService` is the entry point for AI interactions. It delegates prompt preparation to `PromptBuilder` and generation to the `AIClient` contract.

### Infrastructure

Infrastructure implements external concerns: OpenAI communication, structured logging, telemetry, configuration, and cost calculation. It translates external failures into project errors and keeps SDK-specific types and request details at this boundary.

### Domain Contract

`AIClient` is the provider-neutral boundary used by Application. It is currently located in `domain/interfaces` and exposes only the operation required by the application. This contract allows Infrastructure to be replaced without changing `AIService`.

## Current Components

### Presentation

- **CLI Chat** — a terminal adapter that reads user input, invokes `AIService`, renders assistant responses, and handles clean shutdown.

### Application

- **AIService** — orchestrates a single assistant response.
- **PromptBuilder** — the sole location where prompts are composed.
- **AssistantInstructions** — provides default assistant instructions for prompt composition. It currently preserves the existing behavior by returning no additional instructions.
- **AIClient** — the small provider-neutral contract consumed by Application.

### Infrastructure

- **OpenAIClient** — calls the OpenAI Responses API and translates provider failures.
- **Logger** — Pino singleton for structured operational logging.
- **Telemetry** — emits request IDs, provider, operation, duration, usage, and cost metadata.
- **CostCalculator** — calculates estimated cost from provider-reported token usage and centralized model pricing.
- **Configuration** — validates environment values at startup and exposes immutable typed configuration.

## Dependency Direction

The runtime flow is:

```text
Presentation → Application → AIClient → Infrastructure
```

Source-code dependencies are kept inward:

- Presentation may depend on Application and acts as a composition boundary for Infrastructure adapters.
- Application depends on `AIClient`, never on `OpenAIClient` or an OpenAI SDK type.
- Infrastructure implements `AIClient` and must never import Application services.
- Domain contracts remain independent of OpenAI, CLI, and configuration details.

This distinction keeps runtime control flow clear without allowing Infrastructure to depend on Application.

## Extension Boundaries

New channels, such as Alexa, should be Presentation adapters that reuse `AIService`. New AI providers should implement `AIClient`. Conversation state, when introduced, belongs in Application and is translated into provider-specific request formats only by `PromptBuilder` and the corresponding Infrastructure adapter.
