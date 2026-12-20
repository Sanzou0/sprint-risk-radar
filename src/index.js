import Resolver from "@forge/resolver";
import api, { route } from "@forge/api";
import { scoreIssue, summarizeProject } from "./risk.js";

const resolver = new Resolver();
const FIELDS = "summary,status,priority,duedate,assignee,updated,issuelinks,customfield_10016,customfield_10028";

resolver.define("getIssueRisk", async ({ context }) => {
  const issueId = context.extension?.issue?.id;
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueId}?fields=${FIELDS}`);
  if (!res.ok) return { error: `Jira returned ${res.status}` };
  const issue = await res.json();
  return { key: issue.key, summary: issue.fields?.summary, ...scoreIssue(issue) };
});

resolver.define("getProjectRisk", async ({ context }) => {
  const projectKey = context.extension?.project?.key;
  const jql = encodeURIComponent(`project = "${projectKey}" AND statusCategory != Done ORDER BY duedate ASC`);
  const res = await api.asApp().requestJira(
    route`/rest/api/3/search/jql?jql=${jql}&maxResults=100&fields=${FIELDS}`);
  if (!res.ok) return { error: `Jira returned ${res.status}` };
  const data = await res.json();
  return summarizeProject(data.issues || []);
});

export const handler = resolver.getDefinitions();
