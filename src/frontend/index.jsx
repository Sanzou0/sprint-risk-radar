import React, { useEffect, useState } from "react";
import ForgeReconciler, { Text, Heading, Stack, Badge, Spinner } from "@forge/react";
import { invoke } from "@forge/bridge";

const BAND_COLOR = { critical: "removed", "at-risk": "important", watch: "inprogress", healthy: "added", done: "default" };

const App = () => {
  const [data, setData] = useState(null);
  useEffect(() => { invoke("getIssueRisk").then(setData).catch(e => setData({ error: String(e) })); }, []);
  if (!data) return <Spinner />;
  if (data.error) return <Text>Sprint Risk Radar could not read this issue: {data.error}</Text>;
  return (
    <Stack space="space.100">
      <Heading size="medium">Risk {data.score}/100</Heading>
      <Badge appearance={BAND_COLOR[data.band] || "default"}>{data.band}</Badge>
      {data.reasons.map((r, i) => <Text key={i}>+{r.pts} — {r.why}</Text>)}
      <Text>{data.nextAction}</Text>
    </Stack>
  );
};
ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
