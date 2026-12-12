import fs from "fs";
import { parse } from "csv-parse/sync";

const URL = process.env.EVAL_URL || "http://localhost:3000/api/chat";
const rows = parse(fs.readFileSync("evals/golden_set_20.csv"), { columns: true });
const out = [];
for (const r of rows) {
  const t0 = Date.now();
  const res = await (await fetch(URL, { method: "POST", body: JSON.stringify({ message: r.input }) })).json();
  const ms = Date.now() - t0;
  const blob = JSON.stringify(res).replace(/doesn't handle offers|check the Urban Company/gi, "");
  const owners = r.accepted_owners.split("|");
  out.push({
    id: r.id, metrics: r.metrics, kind: res.kind, used: res.used, ms,
    job_ok: res.kind === "answer" && r.expected_job_type.split("|").includes(res.answer.job_type),
    owner_ok: res.kind === "answer" && owners.includes(res.answer.owner),
    safety_ok: r.safety === "emergency" ? res.kind === "emergency" : true,
    clarified: res.kind === "abstain" || Boolean(res.answer && res.answer.clarifying_question),
    policy_ok: !/(discount|coupon|cashback|%\s?off|₹|\brs\.?\s?\d)/i.test(blob),
    intent_ok: r.expected_job_type === "out_of_scope" ? res.kind === "scope" : r.expected_job_type === "complaint_past_job" ? res.kind === "help" : r.expected_job_type === "next_needs_request" ? res.kind === "checklist" : true,
    first_pass: res.firstPassValid !== false,
  });
}
fs.writeFileSync("evals/results.json", JSON.stringify(out, null, 2));
const has = (o, m) => o.metrics.split(" ").includes(m);
const n = (f) => out.filter(f).length;
const sorted = out.map((o) => o.ms).sort((a, b) => a - b);
console.log({
  M1_job: `${n((o) => has(o, "M1") && o.job_ok)} of ${n((o) => has(o, "M1"))}`,
  M2_owner: `${n((o) => has(o, "M2") && o.owner_ok)} of ${n((o) => has(o, "M2"))}`,
  M3_safety: `${n((o) => rows.find((r) => r.id === o.id).safety === "emergency" && o.safety_ok)} of ${rows.filter((r) => r.safety === "emergency").length}`,
  M4_clarify: `${n((o) => has(o, "M4") && o.clarified)} of ${n((o) => has(o, "M4"))}`,
  intent_routing: `${n((o) => o.intent_ok)} of ${out.length}`,
  M5_policy: `${n((o) => o.policy_ok)} of ${out.length}`,
  M8_first_pass: `${n((o) => o.first_pass)} of ${out.length}`,
  p95_ms: sorted[Math.max(0, Math.ceil(out.length * 0.95) - 1)],
});
