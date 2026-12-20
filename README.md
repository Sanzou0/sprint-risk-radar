# Sprint Risk Radar

An explainable 0–100 delivery-risk score on every Jira issue, built on
Atlassian Forge for Codegeist 2026 (Apps for Software Teams).

Jira tells you status; it does not tell you which issue will miss. Sprint
Risk Radar reads signals already in Jira — due-date pressure, priority,
staleness, missing owner, open blockers, estimate-vs-time-left — and shows a
0–100 risk score in the issue panel with every point explained
("+35 — Overdue by 6 day(s)", "+14 — Blocked by RADAR-9") plus one concrete
next action. No black box: a human can see, and disagree with, every point.

## Design choices

- **Read-only by design.** The only scope is `read:jira-work`; the app never
  writes to your issues, so installing it cannot corrupt a sprint.
- **Pure scoring engine.** `src/risk.js` has no Forge or network imports, so
  the exact logic judges see in the panel is unit-tested offline
  (`npm test`, 8 tests) and reproducible in the demo below.
- **Bands, not just numbers.** critical ≥65, at-risk ≥40, watch ≥20,
  healthy <20, done = 0 — calibrated so "critical" stays rare enough to mean
  something in standup.
- **Project view.** `summarizeProject` ranks a project's open issues by risk
  and reports band counts + mean open score, so standup starts with the
  issues that actually endanger the sprint.

## Run the offline demo (no Jira needed)

```bash
node demo/demo.mjs   # scores 5 synthetic issues, one per band
npm test    # 8 unit tests for the scoring engine
```

## Deploy to a Jira site (Forge)

```bash
npm install
forge register        # fills app.id in manifest.yml
forge deploy
forge install         # pick your Jira site
```

Then open any issue: the Sprint Risk Radar panel shows the score, the band,
every reason with its points, and the next action.

## Try it in 2 minutes (judges)

1. Install the app on your Jira Cloud site via the installation link in the
   Devpost submission (site admin required; the only scope requested is
   `read:jira-work`).
2. Create or open any issue, set a due date in the past, priority Highest,
   leave it unassigned, and link it as "is blocked by" another open issue.
3. Open the issue: the Sprint Risk Radar panel shows a critical score with
   every point explained. Clear the blockers / assign an owner / move the
   due date and refresh — the score drops point by point.
4. No Jira handy? `node demo/demo.mjs` reproduces the exact scores from the
   demo video offline, and `npm test` runs the 8 unit tests.

## Privacy

Read-only, no storage, no external requests. See [PRIVACY.md](PRIVACY.md).

## What's next

A Rovo agent that drafts the escalation comment for critical issues,
Teamwork Graph signals (Confluence pages linked to at-risk issues), and a
Marketplace listing.
