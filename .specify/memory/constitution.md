<!--
Sync Impact Report
- Version change: (template) -> 1.0.0
- Modified principles: N/A (initial adoption for qredible-services-api)
- Added sections: Core Principles, Technology and Platform Constraints, Development Workflow and Quality Gates, Governance
- Removed sections: None (template placeholders replaced)
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md (Constitution Check remains compatible)
  - ✅ .specify/templates/spec-template.md (compatible)
  - ✅ .specify/templates/tasks-template.md (compatible)
- Follow-up TODOs: None
-->

# Qredible Services API Constitution

## Core Principles

### I. Code Quality and Maintainability
Implementation MUST remain modular, readable, and type-safe. All changes MUST follow NestJS domain boundaries, keep controllers thin, keep business logic in services, and keep persistence in repositories. Code MUST use explicit TypeScript types at module boundaries and MUST avoid broad refactors not required by the requested behavior.

### II. Testing Standards and Verification
Every behavior change MUST include verification evidence before completion. At minimum, teams MUST run targeted unit tests in `test/unit` and relevant E2E checks in `test/e2e` when HTTP or integration behavior changes. Bug fixes MUST include regression coverage where practical. Use Yarn for test and script commands.

### III. User Experience Consistency
API behavior MUST be consistent for consumers across similar endpoints and workflows. Request/response DTO conventions, validation patterns, and error shapes MUST remain predictable. Changes that affect service consumers (document flows, compliance, company data, task outcomes) MUST preserve established semantics unless the requirement explicitly defines a breaking change.

### IV. Performance Requirements
Technical choices MUST protect API responsiveness, queue throughput, and database efficiency. New code paths MUST avoid avoidable N+1 queries, unbounded loops over large datasets, and unnecessary external calls. For performance-sensitive flows (document processing, OCR, scheduled tasks, Bull jobs), the implementation MUST document measurable goals or constraints and provide verification steps appropriate to the change scope.

### V. Architecture and Integration Integrity
Changes MUST preserve compatibility with core platform constraints: NestJS + TypeScript, MySQL/TypeORM, Redis with Bull, AWS S3/Textract, external integrations (Google, BBB, FDA, Zyte), and documented OpenAPI contracts. Contract-impacting changes MUST include migration guidance, rollback considerations, and explicit validation of dependent clients and workers.

## Technology and Platform Constraints

- Framework: NestJS with TypeScript (`qredible-services-api` package).
- Database: MySQL with TypeORM.
- Queue and caching: Redis with Bull; Redis for caching where used.
- Storage and documents: AWS S3; AWS Textract and Puppeteer for document processing.
- API contracts: Swagger/OpenAPI; `yarn build:open-api-spec` for spec generation and related client codegen scripts where applicable.
- Package manager: Yarn for install and scripts.

## Development Workflow and Quality Gates

- Place new code in the correct domain module and keep DTO boundaries explicit.
- Define acceptance criteria in specs for quality, testing, consistency, and performance impact.
- Implement with surgical edits and avoid unrelated cleanup.
- Run relevant lint, typecheck, and tests for touched areas before completion.
- Record behavior-impacting changes in implementation notes, especially for integrations, queues, and document pipelines.

## Governance

This constitution is the mandatory decision framework for Spec Kit planning, implementation, and review in this repository.

- Technical decisions MUST be justified against these principles.
- When trade-offs exist, prioritize in this order: correctness and safety, user experience consistency, then performance efficiency.
- Any exception to a principle MUST be documented in the plan under complexity or risk tracking, with rationale and mitigation.
- Code reviews MUST verify principle compliance before approval.

Amendments require:

1. A clear rationale for change.
2. Updated wording in this file.
3. Alignment updates in affected rule files, templates, or workflow docs.
4. A semantic version update based on amendment impact.

Versioning policy:

- MAJOR: Principle removed or materially redefined in a backward-incompatible way.
- MINOR: Principle or governance section added, or normative requirements expanded.
- PATCH: Wording clarifications that do not change normative meaning.

**Version**: 1.0.0 | **Ratified**: 2026-04-29 | **Last Amended**: 2026-04-29
