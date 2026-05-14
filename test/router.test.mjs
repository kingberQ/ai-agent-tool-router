import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { routeToolCalls } from "../src/router.mjs";

const calls = JSON.parse(await fs.readFile(new URL("../examples/tool-calls.json", import.meta.url), "utf8"));
const report = routeToolCalls(calls);

assert.equal(report.accepted, 3);
assert.equal(report.rejected, 1);
assert.equal(report.results[0].output.value, 42);
assert.equal(report.results[1].output.value, "ai-agent-tool-router");
assert.equal(report.results[2].output.severity, "high");
assert.equal(report.results[3].error, "tool_not_allowed");
assert.equal(report.audit.length, 4);

const dryRun = routeToolCalls(calls, { dryRun: true });
assert.equal(dryRun.results.filter((item) => item.dryRun).length, 3);
assert.equal(dryRun.rejected, 1);

console.log("router.test.mjs passed");
