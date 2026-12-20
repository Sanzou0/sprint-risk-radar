// Offline demo: scores the synthetic seed issues with the exact engine the
// Forge resolver ships, so the video numbers are reproducible without Jira.
// Run: node demo/demo.mjs
import { readFileSync } from "node:fs";
import { scoreIssue, summarizeProject } from "../src/risk.js";

const DEMO_NOW = Date.parse("2026-12-22T09:00:00Z");
const { issues } = JSON.parse(readFileSync(new URL("./seed-issues.json", import.meta.url)));

for (const issue of issues) {
  const r = scoreIssue(issue, DEMO_NOW);
  console.log(`\n${issue.key}  ${issue.summary}`);
  console.log(`  Risk ${r.score}/100  [${r.band}]`);
  for (const reason of r.reasons) console.log(`  +${reason.pts} — ${reason.why}`);
  console.log(`  Next: ${r.nextAction}`);
}
const s = summarizeProject(issues, DEMO_NOW);
console.log(`\nProject: ${JSON.stringify(s.counts)}  mean open score ${s.meanOpenScore}`);
console.log(`Top risk: ${s.topRisks[0].key} (${s.topRisks[0].score}/100)`);
