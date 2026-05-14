#!/usr/bin/env node
import fs from "node:fs/promises";
import process from "node:process";
import { pathToFileURL } from "node:url";

const TOOLS = {
  "math.add": {
    schema: { a: "number", b: "number" },
    run: ({ a, b }) => ({ value: a + b }),
  },
  "math.percent_change": {
    schema: { from: "number", to: "number" },
    run: ({ from, to }) => ({ value: from === 0 ? null : ((to - from) / from) * 100 }),
  },
  "text.slugify": {
    schema: { value: "string" },
    run: ({ value }) => ({ value: value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }),
  },
  "text.extract_emails": {
    schema: { value: "string" },
    run: ({ value }) => ({ emails: [...value.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)].map((m) => m[0]) }),
  },
  "risk.classify_change": {
    schema: { summary: "string" },
    run: ({ summary }) => classifyRisk(summary),
  },
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseArgs(process.argv.slice(2));
  const calls = JSON.parse(await fs.readFile(args.file, "utf8"));
  const report = routeToolCalls(calls, { dryRun: args.dryRun });
  console.log(JSON.stringify(report, null, 2));
}

function parseArgs(argv) {
  const args = { file: argv.find((arg) => !arg.startsWith("--")), dryRun: argv.includes("--dry-run") };
  if (!args.file) {
    console.error("Usage: node src/router.mjs <tool-calls.json> [--dry-run]");
    process.exit(1);
  }
  return args;
}

export function routeToolCalls(calls, options = {}) {
  const audit = [];
  const results = [];

  for (const call of calls) {
    const startedAt = new Date().toISOString();
    const baseAudit = {
      id: call.id ?? null,
      tool: call.tool,
      startedAt,
      dryRun: Boolean(options.dryRun),
    };

    const tool = TOOLS[call.tool];
    if (!tool) {
      audit.push({ ...baseAudit, status: "rejected", reason: "tool_not_allowed" });
      results.push({ id: call.id, ok: false, error: "tool_not_allowed" });
      continue;
    }

    const validation = validateArgs(tool.schema, call.arguments ?? {});
    if (!validation.ok) {
      audit.push({ ...baseAudit, status: "rejected", reason: "invalid_arguments", details: validation.errors });
      results.push({ id: call.id, ok: false, error: "invalid_arguments", details: validation.errors });
      continue;
    }

    if (options.dryRun) {
      audit.push({ ...baseAudit, status: "dry_run" });
      results.push({ id: call.id, ok: true, dryRun: true, tool: call.tool });
      continue;
    }

    try {
      const output = tool.run(call.arguments);
      audit.push({ ...baseAudit, status: "executed" });
      results.push({ id: call.id, ok: true, tool: call.tool, output });
    } catch (error) {
      audit.push({ ...baseAudit, status: "failed", reason: error.message });
      results.push({ id: call.id, ok: false, error: error.message });
    }
  }

  return {
    accepted: results.filter((item) => item.ok).length,
    rejected: results.filter((item) => !item.ok).length,
    results,
    audit,
  };
}

function validateArgs(schema, args) {
  const errors = [];
  for (const [name, type] of Object.entries(schema)) {
    if (!(name in args)) {
      errors.push(`${name} is required`);
      continue;
    }
    if (typeof args[name] !== type) {
      errors.push(`${name} must be ${type}`);
    }
  }
  for (const name of Object.keys(args)) {
    if (!(name in schema)) errors.push(`${name} is not allowed`);
  }
  return { ok: errors.length === 0, errors };
}

function classifyRisk(summary) {
  const lower = summary.toLowerCase();
  const highSignals = ["auth", "permission", "shell", "exec", "payment", "private key", "delete", "migration"];
  const mediumSignals = ["cache", "retry", "queue", "rate limit", "webhook", "prompt", "tool"];
  const highHits = highSignals.filter((signal) => lower.includes(signal));
  const mediumHits = mediumSignals.filter((signal) => lower.includes(signal));

  if (highHits.length > 0) {
    return { severity: "high", reasons: highHits, recommendation: "Require senior review and targeted regression tests." };
  }
  if (mediumHits.length > 0) {
    return { severity: "medium", reasons: mediumHits, recommendation: "Add focused tests and verify observability." };
  }
  return { severity: "low", reasons: [], recommendation: "Standard review is likely enough." };
}
