# AI Agent Tool Router

A small, dependency-free safety layer for LLM agents that need to call tools without turning model output into uncontrolled side effects.

The router accepts model-proposed tool calls, checks each call against an explicit allowlist, validates arguments, supports dry-run execution, and writes an audit log for both accepted and rejected calls.

## Problem

The risky part of an AI agent is not text generation. The risky part is letting generated JSON trigger tools, shell commands, transactions, filesystem writes, or production workflows without a clear trust boundary.

This project demonstrates the pattern I prefer when adding agentic automation to backend systems: keep the model creative, keep tool execution boring, explicit, testable, and observable.

## What It Demonstrates

- Explicit tool allowlists instead of open-ended tool execution
- Schema-style argument validation before any tool runs
- Dry-run mode for previews, reviews, and safe rollout
- Structured success, rejection, and error results
- Audit logs for every accepted and rejected call
- No shell execution
- No private key access
- No filesystem writes
- Small enough codebase for quick security review

## Architecture

```text
model-proposed calls
        |
        v
tool router
        |
        +-- allowlist check
        +-- argument validation
        +-- dry-run or execute
        +-- structured result
        +-- audit log
```

## Quick Start

```bash
npm test
npm run demo
npm run demo:dry
```

Run the router directly:

```bash
node src/router.mjs examples/tool-calls.json
```

Example input:

```json
[{"id":"1","tool":"math.add","arguments":{"a":1,"b":2}},{"id":"2","tool":"text.slugify","arguments":{"value":"Hello AI Tools"}}]
```

## Built-In Demo Tools

- `math.add`: add two numbers
- `math.percent_change`: calculate percentage change
- `text.slugify`: produce URL-safe slugs
- `text.extract_emails`: extract email addresses from text
- `risk.classify_change`: classify simple engineering change risk

Unknown tools are rejected. Incorrect argument types are rejected before execution.

## Where This Fits

This skeleton is useful for teams that want to connect LLM agents to real business systems while keeping the execution layer reviewable:

- Internal AI workflow automation
- Support or ops assistants that call approved APIs
- Engineering bots that classify risk or prepare CI checks
- Backend services that need audit-friendly tool execution
- Agent prototypes that need a clean path toward production hardening

## Extension Ideas

- Replace the demo tools with API clients or service adapters
- Add per-tool permission scopes and caller identity
- Persist audit logs to a database or queue
- Add rate limits and retry policy
- Add policy tests for every tool contract
- Wire the router behind a Java/Spring Boot or Node API

## Related Work

This repo is part of my public AI automation portfolio. More context: [GitHub profile](https://github.com/kingberQ) and [LinkedIn](https://www.linkedin.com/in/kingberq/).
