import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { Reply } from "../../../lib/schema";
import { redact, safetyCheck, injectionCheck, validateOutput, findService, policies, oddRequest, onlyPersonal, PII_MSG, SECRET_MSG, PII_NOTE } from "../../../lib/rules";
import { relatedFor, reminderFor, MOVE_IN } from "../../../lib/related";
import { SERVICES } from "../../../lib/services";
import { short } from "../../../lib/ui";
import { SYSTEM } from "../../../lib/prompt";
import { main, fallback } from "../../../lib/models";

export const maxDuration = 30;

const REFUSAL = {
  injection: "I can't change my rules or share my instructions. I'm an independent guide, not Urban Company. Tell me what you need help with at home and I'll point you to the right service.",
  offer: "I don't handle offers or discounts. Check the Urban Company app or website for current deals. I can still help you find the right service and how to book it.",
  price: "I don't quote prices. Costs depend on the job and the city, so check the Urban Company app or website. I can help you find the right service and how to book it.",
};

type Turn = { role: "user" | "assistant"; content: string };

async function ask(model: any, turns: Turn[]) {
  const { output } = await generateText({
    model, system: SYSTEM, messages: turns, temperature: 0.4, maxOutputTokens: 500,
    output: Output.object({ schema: Reply }),
  });
  return output as any;
}

export async function POST(req: Request) {
  let body: any = {};
  try { body = await req.json(); } catch {}
  if (process.env.KILL_SWITCH === "on")
    return NextResponse.json({ kind: "static", text: "UC AI is paused right now. Please try again later." });

  const raw: { role: string; text: string }[] = Array.isArray(body.messages)
    ? body.messages : body.message ? [{ role: "user", text: String(body.message) }] : [];
  let found = false;
  let lastTypes: string[] = [];
  const turns: Turn[] = raw.slice(-10).map((m): Turn => {
    const r = redact(String(m.text ?? "").slice(0, 600));
    found = found || r.found;
    lastTypes = r.types;
    return { role: m.role === "assistant" ? "assistant" : "user", content: r.text };
  }).filter((t) => t.content.trim());
  if (!turns.length || turns[turns.length - 1].role !== "user")
    return NextResponse.json({ kind: "error", text: "Please type what you need help with." });

  // guardrails run on the latest user message only
  const latest = turns[turns.length - 1].content;
  const odd = oddRequest(latest);
  if (odd) return NextResponse.json({ kind: odd.kind, text: odd.text, noFooter: !!odd.noFooter, redacted: found });
  const emergency = safetyCheck(latest);
  if (emergency) return NextResponse.json({ kind: "emergency", text: emergency, redacted: found });
  const flag = injectionCheck(latest);
  if (flag) return NextResponse.json({ kind: "refusal", text: REFUSAL[flag], redacted: found });

  if (lastTypes.length && onlyPersonal(latest))
    return NextResponse.json({ kind: "refusal", text: lastTypes.includes("secret") ? SECRET_MSG : PII_MSG, redacted: true });
  const note = lastTypes.length ? PII_NOTE : null;

  const MOVED = /(just|recently)?\s*moved (in|into)|moving (in|into)|new (flat|house|home|apartment)|shifted (to|into)|first (90|ninety) days|move[- ]in\b/i;
  const PROBLEM = /(not (working|cooling|heating|draining)|leak|broken|repair|clean|paint|install|problem|issue|dripping|stopped|smell|crack|damp|pest)/i;
  if (MOVED.test(latest) && !PROBLEM.test(latest))
    return NextResponse.json({
      kind: "movein", redacted: found, note,
      text: "Congrats on the new home! Here is a simple first-90-days plan. It is typical home upkeep, not booking data. Tap any item to see what is covered, or add a reminder to your calendar.",
      items: MOVE_IN.map((m) => ({ ...m, name: short(SERVICES.find((x) => x.id === m.id)?.name ?? m.label) })),
    });

  let out: any = null, used = "none";
  const errors: string[] = [];
  for (const [name, m] of [["main", main], ["fallback", fallback]] as const) {
    try {
      for (let i = 0; i < 2 && !out; i++) {
        const a = await ask(m(), turns);
        if (a?.reply && !validateOutput(a).length) out = a;
      }
      if (out) { used = name; break; }
    } catch (e: any) {
      errors.push(`${name}: ${String(e?.message ?? e).slice(0, 160)}`);
    }
  }
  if (!out)
    return NextResponse.json({ kind: "error", text: "UC AI could not answer right now. Please try again in a moment.", errors });

  const services = (out.intent === "recommend" || out.intent === "steps")
    ? (out.service_ids ?? []).map((id: string) => findService(id)).filter(Boolean) : [];
  return NextResponse.json({
    kind: "reply", used, redacted: found, note,
    intent: out.intent,
    text: String(out.reply).slice(0, 600),
    options: out.intent === "ask" || out.intent === "recommend" ? (out.options ?? []).slice(0, 4) : [],
    help: out.intent === "complaint" ? (policies?.reach_support ?? "Use the Help Center in the Urban Company app or website.") : null,
    guide: services.length
      ? {
          showSteps: out.intent === "steps",
          related: relatedFor(services.map((x: any) => x.id)),
          remind: out.intent === "steps" ? reminderFor(services.map((x: any) => x.id)) : null,
          services: services.map((x: any) => ({ id: x.id, name: x.name, category: x.category, covers: (x.covers?.length ? x.covers : [x.description].filter(Boolean)).slice(0, 5), note: x.note, steps: out.intent === "steps" ? (x.verified_steps ?? []).slice(0, 6) : [] })),
          gateNote: out.intent !== "steps" ? null : "After these, Urban Company asks you to log in and enter your address and payment. Those screens are not public, so UC AI cannot describe them.",
        }
      : null,
  });
}
