import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreIssue, summarizeProject } from "../src/risk.js";
const NOW = Date.parse("2026-12-22T09:00:00Z");
const mk = (fields) => ({ key: "DEMO-1", fields });

test("score is capped at 100 even when every signal fires", () => {
  const r = scoreIssue(mk({
    status: { statusCategory: { key: "indeterminate" } },
    duedate: "2026-12-01", priority: { name: "Highest" },
    updated: "2026-11-01T00:00:00Z", assignee: null, customfield_10016: 21,
    issuelinks: [1, 2, 3].map(n => ({ type: { inward: "is blocked by" },
      inwardIssue: { key: `DEMO-${n}`, fields: { status: { statusCategory: { key: "new" } } } } })),
  }), NOW);
  assert.equal(r.score, 100); assert.equal(r.band, "critical");
});

test("a done blocker does not count as a blocker", () => {
  const r = scoreIssue(mk({
    status: { statusCategory: { key: "new" } }, duedate: "2027-02-01",
    priority: { name: "Low" }, updated: "2026-12-22T08:00:00Z",
    assignee: { displayName: "A" },
    issuelinks: [{ type: { inward: "is blocked by" },
      inwardIssue: { key: "DEMO-9", fields: { status: { statusCategory: { key: "done" } } } } }],
  }), NOW);
  assert.ok(!r.reasons.some(x => x.why.includes("Blocked")));
});

test("missing fields degrade gracefully, never throw", () => {
  const r = scoreIssue(mk({}), NOW);
  assert.ok(r.score >= 0 && r.score <= 100);
  assert.ok(r.reasons.some(x => x.why.includes("No due date")));
  assert.ok(r.reasons.some(x => x.why.includes("Unassigned")));
});

test("empty project summary is well-formed", () => {
  const s = summarizeProject([], NOW);
  assert.equal(s.meanOpenScore, 0); assert.deepEqual(s.topRisks, []);
});
