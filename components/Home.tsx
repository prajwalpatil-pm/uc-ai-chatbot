"use client";
import { useEffect, useRef, useState } from "react";
import { getLast, clearLast, Last } from "../lib/last";
import { useReminders } from "../lib/reminders";
import Icon from "./Icon";
import Mascot from "./Mascot";
import { SERVICES, svcUrl } from "../lib/services";
import { short, catShort, glyphFor, tint } from "../lib/ui";

const GRID: { label: string; g: string; to: string; tab?: string }[] = [
  { label: "Quick help", g: "bolt", to: "quick" },
  { label: "Women's salon", g: "scissors", to: "services", tab: "beauty" },
  { label: "Men's grooming", g: "scissors", to: "services", tab: "beauty" },
  { label: "Deep cleaning", g: "broom", to: "services", tab: "clean" },
  { label: "AC & appliances", g: "ac", to: "services", tab: "repairs" },
  { label: "Electrician & plumber", g: "bulb", to: "services", tab: "repairs" },
  { label: "Painting & decor", g: "roller", to: "services", tab: "repairs" },
  { label: "Pest control", g: "bug", to: "services", tab: "clean" },
];
const CHIPS = ["AC not cooling?", "Tap dripping?", "Damp wall?", "Geyser not heating?", "Cockroaches?"];
const SLIDES = [
  { t: "Just moved in?", s: "Get a simple first-90-days plan for your new home.", q: "I just moved into a new home", c: "from-sky-deep to-[#0b5d6b]" },
  { t: "Find the right service", s: "Repairs, cleaning, painting, salon and more.", q: "", c: "from-[#18181b] to-sky-deep" },
  { t: "Know how to book", s: "Get the booking steps for the service you pick.", q: "", c: "from-[#0b5d6b] to-eta-emerald" },
];

export default function Home({ ask, go, onBell }: { ask: (t: string) => void; go: (to: string, tab?: string) => void; onBell: () => void }) {
  const [q, setQ] = useState("");
  const [slide, setSlide] = useState(0);
  const [last, setLast] = useState<Last | null>(null);
  const rem = useReminders();
  useEffect(() => setLast(getLast()), []);
  const sc = useRef<HTMLDivElement>(null);
  const term = q.trim().toLowerCase();
  const hits = term.length > 1 ? SERVICES.filter((s) => (s.name + " " + s.category + " " + (s.covers ?? "")).toLowerCase().includes(term)).slice(0, 5) : [];
  const native = SERVICES.filter((s) => ["svc_32", "svc_33", "svc_34"].includes(s.id));

  return (
    <div className="pb-6">
      <div className="bg-gradient-to-b from-accent-sky/70 to-surface px-4 pb-3 pt-4" style={{ paddingTop: "max(16px, env(safe-area-inset-top))" }}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[26px] font-extrabold leading-none tracking-[-0.04em] text-ink">UC</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-eta-mint px-2 py-1 text-[11px] font-semibold text-eta-emerald"><Icon name="pin" className="h-3 w-3" />Your home</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onBell} aria-label={`My reminders, ${rem.length}`} className="press relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white"><Icon name="bell" className="h-5 w-5" />{rem.length > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-white">{rem.length}</span>}</button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-[13px] font-bold">P</span>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) ask(q.trim()); }} className="relative flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-4 pr-1.5 shadow-sm focus-within:border-accent-cyan">
          <Icon name="search" className="h-4 w-4 shrink-0 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search a service or ask UC AI" placeholder="Ask UC AI or search a service..." className="min-h-[40px] w-full min-w-0 border-0 bg-transparent p-0 outline-none placeholder:text-ink-soft" enterKeyHint="search" autoComplete="off" />
          <button type="submit" aria-label="Ask UC AI" className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-accent-cyan"><Icon name="sparkle" className="h-5 w-5" fill /></button>
        </form>
        {term.length > 1 && (
          <div className="anim-rise mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-md">
            <button type="button" onClick={() => ask(q.trim())} className="press flex min-h-[48px] w-full items-center gap-3 border-b border-line px-4 text-left text-[14px]"><Icon name="sparkle" className="h-4 w-4 text-accent-amber" fill /><span>Ask UC AI: <b>{q.trim()}</b></span></button>
            {hits.map((s) => (
              <a key={s.id} href={svcUrl(s)} target="_blank" rel="noopener noreferrer" className="press flex min-h-[48px] w-full items-center gap-3 border-b border-line px-4 text-left text-[14px] last:border-0"><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint(s.name)}`}><Icon name={glyphFor(s.name)} className="h-4 w-4" /></span><span className="min-w-0 flex-1 truncate">{short(s.name)}</span><span className="text-[11px] text-ink-soft">{catShort(s.category)}</span></a>
            ))}
          </div>
        )}
        {last && (
          <div className="anim-rise mt-3 flex items-center gap-2 rounded-2xl border border-line bg-white p-2 pl-3 shadow-sm">
            <Icon name="history" className="h-4 w-4 shrink-0 text-sky-deep" />
            <button type="button" onClick={() => ask(`I need ${last.name} again`)} className="press min-h-[40px] flex-1 text-left text-[13px] font-semibold">Need {last.name} again?</button>
            <button type="button" onClick={() => { clearLast(); setLast(null); }} aria-label="Forget this" className="press flex h-9 w-9 items-center justify-center text-ink-soft"><Icon name="close" className="h-4 w-4" /></button>
          </div>
        )}
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {CHIPS.map((c) => <button key={c} type="button" onClick={() => ask(c.replace("?", ""))} className="press min-h-[36px] shrink-0 rounded-full border border-line bg-white px-3 text-[13px] font-semibold">{c}</button>)}
        </div>
      </div>

      <div className="px-4">
        <div ref={sc} onScroll={(e) => { const el = e.currentTarget; setSlide(Math.round(el.scrollLeft / (el.clientWidth * 0.9))); }} className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 [scrollbar-width:none]">
          {SLIDES.map((s) => (
            <button key={s.t} type="button" onClick={() => ask(s.q)} className={`press relative flex min-h-[140px] w-[90%] shrink-0 snap-center flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br ${s.c} p-5 text-left text-white`}>
              <span className="absolute right-3 top-3 opacity-90"><Mascot className="h-16 w-16" /></span>
              <span className="max-w-[70%] text-[20px] font-bold leading-6 tracking-[-0.02em]">{s.t}</span>
              <span className="mt-1 max-w-[80%] text-[13px] leading-[18px] text-white/80">{s.s}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-ink">Ask UC AI<Icon name="sparkle" className="h-3.5 w-3.5 text-accent-amber" fill /></span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">{SLIDES.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all duration-200 ${i === slide ? "w-5 bg-ink" : "w-1.5 bg-line"}`} />)}</div>

        <div className="mt-5 grid grid-cols-4 gap-x-2 gap-y-4">
          {GRID.map((t) => (
            <button key={t.label} type="button" onClick={() => go(t.to, t.tab)} className="press flex flex-col items-center gap-1.5">
              <span className="flex aspect-square w-full items-center justify-center rounded-2xl bg-tile"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint(t.label)}`}><Icon name={t.g} className="h-5 w-5" /></span></span>
              <span className="text-center text-[11.5px] font-semibold leading-[14px]">{t.label}</span>
            </button>
          ))}
        </div>

        <h2 className="mb-3 mt-7 text-[18px] font-bold tracking-[-0.02em]">In the spotlight</h2>
        <button type="button" onClick={() => ask("")} className="press flex w-full items-center gap-4 rounded-3xl border border-line bg-white p-4 text-left shadow-sm">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-accent-sky"><Mascot className="h-14 w-14" /></span>
          <span className="min-w-0 flex-1"><b className="block text-[15px]">Not sure which service you need?</b><span className="mt-0.5 block text-[13px] leading-[18px] text-ink-soft">Tell UC AI what is going on. It finds the service and shows how to book it.</span></span>
          <Icon name="chevron" className="h-4 w-4 -rotate-90 text-ink-soft" />
        </button>

        <div className="mb-3 mt-7 flex items-center justify-between"><h2 className="text-[18px] font-bold tracking-[-0.02em]">Smart devices</h2><button type="button" onClick={() => go("native")} className="press min-h-[36px] text-[13px] font-semibold text-sky-deep">Explore all</button></div>
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {native.map((s) => (
            <a key={s.id} href={svcUrl(s)} target="_blank" rel="noopener noreferrer" className="press block w-[150px] shrink-0 rounded-2xl border border-line bg-white p-3 text-left">
              <span className={`flex h-24 items-center justify-center rounded-xl ${tint(s.name)}`}><Icon name={glyphFor(s.name)} className="h-10 w-10" /></span>
              <b className="mt-2 block text-[13px] leading-4">{short(s.name)}</b>
              <span className="text-[11px] text-ink-soft">Native by Urban Company</span>
            </a>
          ))}
        </div>

        <p className="mt-7 text-center text-[11px] leading-4 text-ink-soft">Concept prototype, not an official Urban Company app. It never books, never messages anyone, and never shows prices or offers.</p>
      </div>
    </div>
  );
}
