// Sprint Risk Radar — original risk-scoring engine (pure, testable).
// Scores a Jira issue 0..100 from delivery signals a team already has,
// and explains every point so a human can disagree with it.
const DAY = 86400000;
function daysBetween(a, b) { return (b - a) / DAY; }

export function scoreIssue(issue, now = Date.now()) {
  const f = issue.fields || {};
  const reasons = [];
  let score = 0;
  const add = (pts, why) => { if (pts > 0) { score += pts; reasons.push({ pts, why }); } };

  const status = (f.status?.statusCategory?.key || "").toLowerCase(); // new|indeterminate|done
  if (status === "done") return { score: 0, band: "done", reasons: [{ pts: 0, why: "Issue is done" }], nextAction: "None" };

  // 1) Due-date pressure (max 35)
  if (f.duedate) {
    const d = daysBetween(now, Date.parse(f.duedate));
    if (d < 0) add(35, `Overdue by ${Math.ceil(-d)} day(s)`);
    else if (d <= 1) add(30, "Due within 24 hours");
    else if (d <= 3) add(20, `Due in ${Math.ceil(d)} days`);
    else if (d <= 7) add(10, `Due in ${Math.ceil(d)} days`);
  } else add(6, "No due date set — risk is invisible");

  // 2) Priority weight (max 15)
  const prio = (f.priority?.name || "").toLowerCase();
  add({ highest: 15, high: 11, medium: 6, low: 2, lowest: 0 }[prio] ?? 4, `Priority: ${f.priority?.name || "unset"}`);

  // 3) Staleness: no update while in progress (max 20)
  const updated = f.updated ? Date.parse(f.updated) : null;
  if (updated) {
    const idle = daysBetween(updated, now);
    if (status === "indeterminate" && idle > 5) add(20, `In progress but untouched for ${Math.floor(idle)} days`);
    else if (idle > 10) add(14, `Untouched for ${Math.floor(idle)} days`);
    else if (idle > 5) add(8, `Untouched for ${Math.floor(idle)} days`);
  }

  // 4) Ownership & blockers (max 20)
  if (!f.assignee) add(10, "Unassigned");
  const blockers = (f.issuelinks || []).filter(l =>
    (l.type?.inward || "").toLowerCase().includes("blocked") && l.inwardIssue &&
    (l.inwardIssue.fields?.status?.statusCategory?.key || "") !== "done");
  if (blockers.length) add(Math.min(20, 8 + 6 * blockers.length),
    `Blocked by ${blockers.map(b => b.inwardIssue.key).join(", ")}`);

  // 5) Size vs. time left (max 10): big estimate + near due date
  const points = f.customfield_10016 ?? f.customfield_10028 ?? null; // story points (common ids)
  if (points != null && f.duedate) {
    const d = daysBetween(now, Date.parse(f.duedate));
    if (points >= 8 && d <= 3) add(10, `${points} story points with <=3 days left`);
    else if (points >= 13 && d <= 7) add(6, `${points} story points with <=7 days left`);
  }

  score = Math.min(100, score);
  const band = score >= 65 ? "critical" : score >= 40 ? "at-risk" : score >= 20 ? "watch" : "healthy";
  const nextAction =
    band === "critical" ? "Escalate today: unblock, reassign, or move the due date explicitly."
    : band === "at-risk" ? "Owner posts a status update and a concrete next step today."
    : band === "watch" ? "Check in at the next standup."
    : "No action needed.";
  return { score, band, reasons: reasons.sort((a, b) => b.pts - a.pts), nextAction };
}

export function summarizeProject(issues, now = Date.now()) {
  const scored = issues.map(i => ({ key: i.key, ...scoreIssue(i, now) }))
    .sort((a, b) => b.score - a.score);
  const counts = { critical: 0, "at-risk": 0, watch: 0, healthy: 0, done: 0 };
  for (const s of scored) counts[s.band]++;
  const open = scored.filter(s => s.band !== "done");
  return {
    counts,
    meanOpenScore: open.length ? Math.round(open.reduce((a, s) => a + s.score, 0) / open.length) : 0,
    topRisks: scored.slice(0, 10),
  };
}
