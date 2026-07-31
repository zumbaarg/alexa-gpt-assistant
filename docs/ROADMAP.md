# Roadmap

This roadmap is a living planning document. Each story should remain focused and preserve existing architectural boundaries.

## Sprint 1 – AI Platform Foundation

### ✅ US-001 – Bootstrap

- **Objective:** Establish the TypeScript project foundation.
- **Acceptance criteria:** The project builds and has a runnable entry point.
- **Out of scope:** AI integration and delivery-channel features.

### ✅ US-002 – Configuration & Logger

- **Objective:** Provide validated immutable configuration and structured logging.
- **Acceptance criteria:** Startup configuration is validated and production logs are structured.
- **Out of scope:** Application workflows and provider communication.

### ✅ US-003 – OpenAI Integration & Observability

- **Objective:** Integrate the Responses API with error translation, telemetry, and cost estimation.
- **Acceptance criteria:** Requests produce structured technical telemetry and provider errors are translated.
- **Out of scope:** Conversation state and tool calling.

### ✅ US-004 – Application Layer

- **Objective:** Introduce `AIService` and isolate prompt composition from Infrastructure.
- **Acceptance criteria:** Consumers invoke `AIService` rather than using provider behavior directly.
- **Out of scope:** New assistant capabilities and conversation history.

### ✅ US-005 – Prompt Composition

- **Objective:** Separate default assistant instructions from prompt construction.
- **Acceptance criteria:** `AssistantInstructions` and `PromptBuilder` preserve existing prompt behavior.
- **Out of scope:** Personas, dynamic prompts, and memory.

### ✅ US-006 – Interactive CLI Chat

- **Objective:** Provide a terminal simulator that reuses the existing application flow.
- **Acceptance criteria:** Users can exchange multiple messages and exit cleanly.
- **Out of scope:** Alexa SDK integration, persistent sessions, and conversation history.

## Sprint 2 – Conversational Assistant

### US-007 – Conversation Context

- **Objective:** Introduce provider-independent in-memory conversation context in Application.
- **Acceptance criteria:** Context is passed through `PromptBuilder` without changing provider ownership.
- **Out of scope:** Persistent storage and cross-session memory.

### US-008 – Runtime Tools

- **Objective:** Define a safe application-level runtime-tool boundary.
- **Acceptance criteria:** Tools are invoked through explicit contracts with validation and observability.
- **Out of scope:** Unbounded tool execution and third-party automation catalogs.

### US-009 – Alexa Adapter

- **Objective:** Add an Alexa Presentation adapter that reuses `AIService`.
- **Acceptance criteria:** Alexa requests are translated to the existing application API without OpenAI SDK use in the adapter.
- **Out of scope:** New AI-provider behavior and conversation persistence.

### US-010 – Persistent Memory

- **Objective:** Add a provider-independent persistence boundary for conversation memory.
- **Acceptance criteria:** Memory can be stored and retrieved through an Application-facing contract.
- **Out of scope:** Retrieval-augmented generation and vector search.
