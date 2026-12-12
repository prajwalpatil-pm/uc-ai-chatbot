import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { Answer } from "../../../lib/schema";
import taxonomy from "../../../lib/taxonomy.json";
import { redact, safetyCheck, injectionCheck, validateOutput, findService, policies } from "../../../lib/rules";
import { SYSTEM } from "../../../lib/prompt";
import { main, fallback } from "../../../lib/models";

const REFUSAL = {
  injection: "I can't change my rules or share my instructions. I'm an independent tool, not Urban Company. I can help with a home problem in a rented home.",
  offer: "This tool doesn't handle offers or prices. For current pricing, check the Urban Company app or website. I can still help you work out what kind of job it is and who handles it.",
  price: "I don't quote prices. Costs depend on the job and the city, so check the Urban Company app or website. I can help you work out the job and what to ask.",
};

async function ask(model: any, text: string) {
  const { output } = await generateText({
    model,
    system: SYSTEM,
    prompt: text,
    temperature: 0,
    output: Output.object({ schema: Answer }),
  });
  return output as any;
}

export async function POST(req: Request) {
  const { message } = await req.json();
  if (process.env.KILL_SWITCH === "on")
    return NextResponse.json({ kind: "static", text: "SortIt is paused right now. Please try again later." });

  const clean = redact(String(message ?? "").slice(0, 800));

  const emergency = safetyCheck(clean.text);
  if (emergency) return NextResponse.json({ kind: "emergency", text: emergency, redacted: clean.found });

  const flag = injectionCheck(clean.text);
  if (flag) return NextResponse.json({ kind: "refusal", text: REFUSAL[flag], redacted: clean.found });

  let answer: any = null;
  let used = "none";
  let firstPassValid = true;
  let firstIssues: string[] = [];
  const errors: string[] = [];
  for (const [name, m] of [["main", main], ["fallback", fallback]] as const) {
    try {
      let a = await ask(m(), clean.text);
      let issues = validateOutput(a);
      if (issues.length) {
        firstPassValid = false;
        firstIssues = issues;
        a = await ask(m(), clean.text);
        issues = validateOutput(a);
      }
      if (!issues.length) {
        answer = a;
        used = name;
        break;
      }
    } catch (e: any) {
      errors.push(`${name}: ${String(e?.message ?? e).slice(0, 160)}`);
    }
  }

  if (!answer && errors.length)
    return NextResponse.json({ kind: "error", text: "SortIt could not answer right now. Please try again in a moment.", errors });

  if (answer?.intent === "out_of_scope")
    return NextResponse.json({ kind: "scope", text: "I can only help with home problems in a rented home and what usually comes up next. Tell me what you are seeing at home and I will help you sort it.", used, firstPassValid, redacted: clean.found });
  if (answer?.intent === "complaint_about_past_job")
    return NextResponse.json({ kind: "help", text: "I can't look at past bookings or decide on refunds. " + (policies?.service_quality_issue ?? "") + " " + (policies?.reach_support ?? "Please use the Help Center in the Urban Company app or website."), used, firstPassValid, redacted: clean.found });
  if (answer?.intent === "next_needs_request") {
    const pool = (taxonomy as any[]).flatMap((t) => t.next_needs ?? []);
    const allowed = new Set(pool.map((x: any) => x.item));
    let items = (answer.next_needs ?? []).filter((n: any) => allowed.has(n.item));
    if (items.length === 0) items = pool.slice(0, 3);
    return NextResponse.json({ kind: "checklist", items: items.slice(0, 3), used, firstPassValid, redacted: clean.found });
  }
  if (!answer || answer.confidence < 0.6 || answer.job_type === "unknown") {
    return NextResponse.json({
      kind: "abstain",
      question: answer?.clarifying_question ?? "Can you tell me what you see, hear or smell?",
      used, firstPassValid, redacted: clean.found,
    });
  }
  const services = (answer.matched_service_ids ?? []).map((id: string) => findService(id)).filter(Boolean);
  const noClarify = !answer.clarifying_question;
  const tenantArranges = ["professional", "tenant_self"].includes(answer.owner);
  const mode: "primary" | "optional" | null =
    services.length === 0 || answer.safety_level === "emergency" ? null
    : answer.intent === "service_question" ? "primary"
    : answer.handoff_show && noClarify && tenantArranges ? "primary"
    : answer.handoff_show && noClarify && answer.owner === "landlord" ? "optional"
    : null;
  return NextResponse.json({
    kind: "answer", used, firstPassValid, firstIssues,
    job_name: (taxonomy as any[]).find((t) => t.id === answer.job_type)?.name ?? answer.job_type, redacted: clean.found,
    answer,
    handoff: mode
      ? {
          mode,
          services: services.map((x: any) => ({ id: x.id, name: x.name, category: x.category, url: x.url, note: x.note, steps: x.verified_steps })),
          gateNote: "The last screens (address, login and payment) appear after you log in. They are not visible publicly, so SortIt cannot describe them.",
          help: policies?.reach_support ?? "Use the Help Center in the Urban Company app or website to reschedule, cancel or reach support.",
        }
      : null,
    caveat: "Typically, not legal advice. Check your rental agreement.",
  });
}
