import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreIssue, summarizeProject } from "../src/risk.js";
const NOW = Date.parse("2026-12-15T12:00:00Z");
const mk = (fields) => ({ key: "DEMO-1", fields });

test("overdue, blocked, unassigned, stale => critical with reasons", () => {
  const r = scoreIssue(mk({
    status: { statusCategory: { key: "indeterminate" } },
    duedate: "2026-12-10", priority: { name: "Highest" },
    updated: "2026-12-01T00:00:00Z", assignee: null,
    issuelinks: [{ type: { inward: "is blocked by" },
      inwardIssue: { key: "DEMO-9", fields: { status: { statusCategory: { key: "new" } } } } }],
  }), NOW);
  assert.equal(r.band, "critical"); assert.ok(r.score >= 65);
  assert.ok(r.reasons.some(x => x.why.includes("DEMO-9")));
});
test("done issue scores zero", () => {
  const r = scoreIssue(mk({ status: { statusCategory: { key: "done" } }, duedate: "2026-12-01" }), NOW);
  assert.deepEqual([r.score, r.band], [0, "done"]);
});
test("healthy issue stays low", () => {
  const r = scoreIssue(mk({
    status: { statusCategory: { key: "indeterminate" } }, duedate: "2027-01-15",
    priority: { name: "Low" }, updated: "2026-12-15T10:00:00Z", assignee: { displayName: "A" },
  }), NOW);
  assert.equal(r.band, "healthy");
});
test("project summary ranks worst first", () => {
  const s = summarizeProject([
    { key: "A-1", fields: { status: { statusCategory: { key: "new" } }, duedate: "2027-02-01", assignee: {} } },
    { key: "A-2", fields: { status: { statusCategory: { key: "new" } }, duedate: "2026-12-01", assignee: null, priority: { name: "Highest" } } },
  ], NOW);
  assert.equal(s.topRisks[0].key, "A-2");
});
