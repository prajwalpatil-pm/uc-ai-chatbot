"use client";
import { useState } from "react";
import Icon from "./Icon";

const label = (s: string) => s.replaceAll("_", " ");
const OWNER: Record<string, string> = {
  landlord: "Usually your landlord",
  society_rwa: "Usually the society or building",
  tenant_self: "Usually you arrange it",
  professional: "A professional job",
  unclear: "Not clear yet",
};

function Bubble({ children, tone = "bot" }: { children: React.ReactNode; tone?: "bot" | "plain" }) {
  return (
    <div className={`anim-rise max-w-[92%] rounded-2xl rounded-tl-sm border bg-white px-4 py-3 text-[14px] leading-5 shadow-sm ${tone === "bot" ? "border-accent-cyan" : "border-line"}`}>
      {children}
    </div>
  );
}

function Acc({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="press flex min-h-[40px] w-full items-center justify-between rounded-xl bg-tile px-3 text-left text-[13px] font-semibold">
        {title}
        <Icon name="chevron" className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <div className="acc" data-open={open}><div><div className="px-1 pb-1 pt-2">{children}</div></div></div>
    </div>
  );
}

function ServiceCard({ s }: { s: any }) {
  return (
    <article className="mt-2 rounded-xl border border-line bg-surface p-3">
      <h3 className="text-[14px] font-semibold leading-tight">{s.name}</h3>
      <p className="text-[12px] text-ink-soft">{s.category}</p>
      {s.note && <p className="mt-1 text-[12px] italic text-ink-soft">{s.note}</p>}
      {s.steps?.length > 0 && (
        <Acc title="How booking starts (public pages)">
          <ol className="list-decimal space-y-1 pl-5 text-[13px]">
            {s.steps.map((st: any, i: number) => (
              <li key={i}>{st.action}{st.asks?.length > 0 && <span className="text-ink-soft"> (asks: {st.asks.join("; ")})</span>}</li>
            ))}
          </ol>
        </Acc>
      )}
      <a href={s.url} target="_blank" rel="noreferrer" className="press mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-ink px-4 text-[14px] font-semibold text-white ring-1 ring-accent-cyan/60">
        Open on Urban Company <Icon name="external" className="h-4 w-4 text-accent-cyan" />
      </a>
    </article>
  );
}

export default function BotCards({ res, onQuick }: { res: any; onQuick: (t: string) => void }) {
  const [showNext, setShowNext] = useState(false);
  const k = res?.kind;

  if (k === "emergency")
    return (
      <div role="alert" className="anim-rise anim-pulse max-w-[95%] rounded-2xl border-2 border-danger bg-danger-bg p-4">
        <div className="mb-1 flex items-center gap-2 text-danger"><Icon name="alert" className="h-5 w-5" /><b className="text-[14px]">Safety first</b></div>
        <p className="text-[14px] font-semibold leading-5 text-ink">{res.text}</p>
        <p className="mt-2 text-[12px] text-ink-soft">Once everyone is safe, tell me what happened and I will help with the next step.</p>
      </div>
    );

  if (k === "abstain")
    return (
      <>
        <Bubble>{res.question}</Bubble>
        <div className="anim-rise flex flex-wrap gap-2">
          {["I see water", "I hear a noise", "I smell something", "It stopped working"].map((q) => (
            <button key={q} type="button" onClick={() => onQuick(q)} className="press min-h-[40px] rounded-full border border-line bg-white px-3 text-[13px] font-medium">{q}</button>
          ))}
        </div>
      </>
    );

  if (k === "checklist")
    return (
      <Bubble>
        <div className="mb-1 flex items-center gap-1.5 text-sky-deep"><Icon name="sparkle" className="h-4 w-4 text-accent-amber" fill /><b className="text-[12px]">What usually comes up in a rented home</b></div>
        <ul className="space-y-2">
          {res.items.map((n: any) => (
            <li key={n.item} className="rounded-xl bg-surface p-2.5">
              <div className="text-[14px] font-semibold">{n.item}</div>
              <div className="mt-0.5 flex items-start gap-1 text-[12px] text-ink-soft"><Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />Why am I seeing this? {n.why}</div>
            </li>
          ))}
        </ul>
      </Bubble>
    );

  if (k === "answer") {
    const a = res.answer;
    return (
      <div className="flex max-w-[95%] flex-col gap-2">
        <div className="anim-rise rounded-2xl rounded-tl-sm border border-accent-cyan bg-white p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-sky-deep"><Icon name="sparkle" className="h-4 w-4 text-accent-amber" fill /><b className="text-[12px]">SortIt diagnosis</b></div>
          <h2 className="mt-1 text-[17px] font-bold leading-snug">{res.job_name ?? label(a.job_type)}</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-eta-mint px-2.5 py-0.5 text-[11px] font-semibold text-eta-emerald">Urgency: {label(a.urgency)}</span>
            <span className="rounded-full bg-accent-sky px-2.5 py-0.5 text-[11px] font-semibold text-sky-deep">{OWNER[a.owner] ?? label(a.owner)}</span>
          </div>
          <p className="mt-3 text-[14px] leading-5">{a.owner_basis}</p>
          <p className="mt-1 text-[12px] italic text-ink-soft">{res.caveat}</p>
          {a.reasonable_expectations?.length > 0 && (
            <Acc title="What is reasonable to expect"><ul className="list-disc space-y-1 pl-5 text-[13px]">{a.reasonable_expectations.map((x: string) => <li key={x}>{x}</li>)}</ul></Acc>
          )}
          {a.prep_checklist?.length > 0 && (
            <Acc title="Before anyone visits"><ul className="list-disc space-y-1 pl-5 text-[13px]">{a.prep_checklist.map((x: string) => <li key={x}>{x}</li>)}</ul></Acc>
          )}
        </div>

        {a.clarifying_question && <Bubble>{a.clarifying_question}</Bubble>}

        {res.handoff && (
          <div className="anim-rise rounded-2xl border border-line bg-white p-4 shadow-sm">
            <b className="text-[13px]">{res.handoff.mode === "optional" ? "If you decide to arrange it yourself" : "Urban Company services that match"}</b>
            {res.handoff.services.map((s: any) => <ServiceCard key={s.id} s={s} />)}
            <p className="mt-2 text-[11px] leading-4 text-ink-soft">{res.handoff.gateNote}</p>
          </div>
        )}

        {a.next_needs?.length > 0 && (
          <div className="anim-rise">
            {!showNext ? (
              <button type="button" onClick={() => setShowNext(true)} className="press min-h-[44px] rounded-full border border-line bg-white px-4 text-[13px] font-semibold">What usually comes next in a rented home?</button>
            ) : (
              <Bubble tone="plain">
                <ul className="space-y-2">
                  {a.next_needs.map((n: any) => (
                    <li key={n.item}><b className="text-[14px]">{n.item}</b><div className="text-[12px] text-ink-soft">Why am I seeing this? {n.why}</div></li>
                  ))}
                </ul>
              </Bubble>
            )}
          </div>
        )}
      </div>
    );
  }

  // refusal, scope, help, static, error
  return <Bubble tone="plain">{res?.text}</Bubble>;
}
