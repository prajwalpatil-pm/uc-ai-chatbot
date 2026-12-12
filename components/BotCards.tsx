"use client";
import { useState } from "react";
import Icon from "./Icon";
import { downloadIcs } from "../lib/ics";
import { addReminder } from "../lib/reminders";

function RemindBtn({ name, day, why, compact = false }: { name: string; day: number; why: string; compact?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={() => { addReminder(name, why, day); downloadIcs(`Check: ${name}`, `Reminder you set in UC AI: ${why}. Open UC AI to see what ${name} covers.`, day); setDone(true); }} className={`press inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-line bg-white px-3 text-[12.5px] font-semibold ${done ? "text-eta-emerald" : "text-ink"}`}>
      <Icon name={done ? "check" : "bell"} className="h-4 w-4" />{done ? "Added to calendar" : compact ? `Remind me, day ${day}` : `Add reminder for day ${day}`}
    </button>
  );
}

function Bubble({ children }: { children: React.ReactNode }) {
  return <div className="anim-rise max-w-[92%] rounded-2xl rounded-tl-sm border border-accent-cyan bg-white px-4 py-3 text-[14px] leading-5 shadow-sm">{children}</div>;
}

function Guide({ guide, onQuick }: { guide: any; onQuick: (t: string) => void }) {
  return (
    <div className="anim-rise flex max-w-[95%] flex-col gap-2">
      {guide.services.map((s: any) => (
        <article key={s.id} className="rounded-2xl border border-line bg-white p-3 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wide text-sky-deep">{guide.showSteps ? "How to book" : "Recommended service"}</div>
          <h3 className="mt-0.5 text-[15px] font-bold leading-tight">{s.name.split("/")[0].trim()}</h3>
          <p className="text-[12px] text-ink-soft">{s.category.replace(/\(.*\)/, "").trim()}</p>
          {!guide.showSteps && s.covers?.length > 0 && (
            <div className="mt-2">
              <div className="text-[12px] font-semibold">What is covered</div>
              <ul className="mt-1 space-y-1">
                {s.covers.map((c: string, i: number) => <li key={i} className="flex gap-2 text-[13px] leading-[18px]"><Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-eta-emerald" stroke={2.4} /><span>{c}</span></li>)}
              </ul>
              {s.note && <p className="mt-1.5 text-[12px] italic text-ink-soft">{s.note}</p>}
            </div>
          )}
          {guide.showSteps && s.steps?.length > 0 && (
            <ol className="mt-2 space-y-1.5">
              {s.steps.map((st: any, i: number) => (
                <li key={i} className="flex gap-2.5 text-[13px] leading-[18px]">
                  <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[10.5px] font-bold text-white">{i + 1}</span>
                  <span>{st.action}</span>
                </li>
              ))}
            </ol>
          )}
        </article>
      ))}
      {guide.remind && (
        <div className="rounded-2xl border border-line bg-white p-3 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wide text-sky-deep">Want a nudge later?</div>
          <p className="mt-1 text-[13px] leading-[18px]">Add a calendar reminder around day {guide.remind.day} to check <b>{guide.remind.name}</b>. {guide.remind.why}.</p>
          <div className="mt-2"><RemindBtn name={guide.remind.name} day={guide.remind.day} why={guide.remind.why} /></div>
          <p className="mt-1.5 text-[11px] text-ink-soft">One reminder, saved on your phone. Nothing is sent or stored by UC AI.</p>
        </div>
      )}
      {guide.related?.length > 0 && (
        <div className="rounded-2xl border border-line bg-white p-3 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wide text-sky-deep">You may also need</div>
          <div className="mt-2 space-y-2">
            {guide.related.map((r: any) => (
              <button key={r.id} type="button" onClick={() => onQuick(`Tell me about ${r.name}`)} className="press flex min-h-[48px] w-full items-center gap-3 rounded-xl bg-tile px-3 py-2 text-left">
                <span className="min-w-0 flex-1"><b className="block text-[13px] leading-4">{r.name}</b><span className="block text-[12px] leading-4 text-ink-soft">{r.why}</span></span>
                <Icon name="chevron" className="h-4 w-4 -rotate-90 text-ink-soft" />
              </button>
            ))}
          </div>
        </div>
      )}
      {guide.gateNote && <p className="px-1 text-[11.5px] leading-4 text-ink-soft">{guide.gateNote}</p>}
    </div>
  );
}

export default function BotCards({ res, onQuick }: { res: any; onQuick: (t: string) => void }) {
  const k = res?.kind;

  if (k === "emergency")
    return (
      <div role="alert" className="anim-rise max-w-[95%] rounded-2xl border-2 border-danger bg-danger-bg p-4">
        <div className="mb-1 flex items-center gap-2 text-danger"><Icon name="alert" className="h-5 w-5" /><b className="text-[14px]">Safety first</b></div>
        <p className="text-[14px] font-semibold leading-5 text-ink">{res.text}</p>
        {!res.noFooter && <p className="mt-2 text-[12px] text-ink-soft">Once everyone is safe, tell me what happened and I will help with the next step.</p>}
      </div>
    );

  if (k === "movein")
    return (
      <div className="anim-rise flex max-w-[95%] flex-col gap-2">
        <Bubble>{res.text}{res.note && <p className="mt-2 text-[12px] italic text-ink-soft">{res.note}</p>}</Bubble>
        <div className="rounded-2xl border border-line bg-white p-3 shadow-sm">
          <div className="text-[11px] font-bold uppercase tracking-wide text-sky-deep">Your first 90 days</div>
          <ol className="mt-2 space-y-2">
            {res.items.map((m: any) => (
              <li key={m.id} className="rounded-xl bg-tile p-2.5">
                <button type="button" onClick={() => onQuick(`Tell me about ${m.label}`)} className="press flex w-full items-start gap-3 text-left">
                  <span className="flex h-8 min-w-[44px] items-center justify-center rounded-full bg-ink px-2 text-[11px] font-bold text-white">Day {m.day}</span>
                  <span className="min-w-0 flex-1"><b className="block text-[13px] leading-4">{m.label}</b><span className="block text-[12px] leading-4 text-ink-soft">{m.why}</span></span>
                </button>
                <div className="mt-1.5 pl-[56px]"><RemindBtn compact name={m.label} day={m.day} why={m.why} /></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );

  if (k === "reply")
    return (
      <>
        <Bubble>{res.text}{res.help && <p className="mt-2 text-[13px] text-ink-soft">{res.help}</p>}{res.note && <p className="mt-2 text-[12px] italic text-ink-soft">{res.note}</p>}</Bubble>
        {res.options?.length > 0 && (
          <div className="anim-rise flex flex-wrap gap-2">
            {res.options.map((q: string) => <button key={q} type="button" onClick={() => onQuick(q)} className="press min-h-[40px] rounded-full border border-line bg-white px-3 text-[13px] font-medium">{q}</button>)}
          </div>
        )}
        {res.guide && <Guide guide={res.guide} onQuick={onQuick} />}
      </>
    );

  // refusal, static, error
  return <Bubble>{res?.text ?? "Something went wrong. Please try again."}</Bubble>;
}
