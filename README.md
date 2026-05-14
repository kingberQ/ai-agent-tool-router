# AI Agent Tool Router

Safe tool-routing skeleton for AI agents.

The router accepts model-proposed tool calls, validates them against an allowlist,
executes only safe local tools, and emits an audit log. It is intentionally small
and dependency-free so the trust boundary is easy to inspect.

## Quick Start

```bash
npm test
npm run demo
npm run demo:dry
```

Input format:

```json
[
  {"id": "1", "tool": "math.add", "arguments": {"a": 1, "b": 2}},
  {"id": "2", "tool": "text.slugify", "arguments": {"value": "Hello AI Tools"}}
]
```

Run:

```bash
node src/router.mjs examples/tool-calls.json
```

## Built-In Tools

- `math.add`: add two numbers
- `math.percent_change`: calculate percentage change
- `text.slugify`: produce URL-safe slugs
- `text.extract_emails`: extract email addresses from text
- `risk.classify_change`: classify simple engineering change risk

Unknown tools are rejected. Arguments are type-checked before execution.

## Why This Exists

The dangerous part of AI agents is not text generation. The dangerous part is
letting model output trigger tools, shell commands, transactions, or production
side effects. This project shows a conservative pattern:

- explicit tool allowlist
- schema-style argument checks
- dry-run mode
- structured results
- audit log for every accepted and rejected call
- no shell execution
- no private key access
- no filesystem writes

This is the pattern I prefer when adding AI automation to backend systems.
