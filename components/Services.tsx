"use client";
import { useState } from "react";
import Icon from "./Icon";
import { SERVICES, Svc } from "./ServiceSheet";
import { short, glyphFor, tint, TABS, PROBLEMS } from "../lib/ui";

export default function Services({ ask, openSvc, initialTab }: { ask: (t: string) => void; openSvc: (s: Svc) => void; initialTab?: string }) {
  const [tab, setTab] = useState<string>(initialTab ?? "repairs");
  const [q, setQ] = useState("");
  const t = TABS.find((x) => x.id === tab) ?? TABS[0];
  const list = SERVICES.filter((s) => (t.cats as readonly string[]).includes(s.category) && (!q.trim() || short(s.name).toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <div className="pb-6">
      <div className="rounded-b-[28px] bg-gradient-to-b from-[#0b5d6b] to-[#0b825b] px-4 pb-5 text-white" style={{ paddingTop: "max(16px, env(safe-area-inset-top))" }}>
        <div className="mb-3 text-[22px] font-extrabold tracking-[-0.04em]">UC</div>
        <div role="tablist" className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {TABS.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} type="button" onClick={() => setTab(x.id)} className={`press min-h-[38px] shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors duration-150 ${tab === x.id ? "bg-white text-ink" : "bg-white/15 text-white"}`}>{x.label}</button>
          ))}
        </div>
        <h1 key={t.id} className="anim-rise mt-4 text-[22px] font-bold leading-7 tracking-[-0.02em]">{t.title}</h1>
        <p className="text-[13px] text-white/80">{t.sub}</p>
        <label className="mt-3 flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-ink"><Icon name="search" className="h-4 w-4 text-ink-soft" /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search services" placeholder="Search in this section" className="min-h-[38px] w-full border-0 bg-transparent p-0 outline-none placeholder:text-ink-soft" /></label>
      </div>
      <div key={t.id + q} className="anim-tab px-4">
        <div className="mt-5 grid grid-cols-3 gap-x-2 gap-y-4">
          {list.map((s) => (
            <button key={s.id} type="button" onClick={() => openSvc(s)} className="press flex flex-col items-center gap-1.5">
              <span className="flex aspect-square w-full items-center justify-center rounded-2xl bg-tile"><span className={`flex h-12 w-12 items-center justify-center rounded-xl ${tint(s.name)}`}><Icon name={glyphFor(s.name)} className="h-6 w-6" /></span></span>
              <span className="text-center text-[12px] font-semibold leading-4">{short(s.name)}</span>
            </button>
          ))}
          {list.length === 0 && <p className="col-span-3 py-6 text-center text-[13px] text-ink-soft">No match here. Try asking UC AI instead.</p>}
        </div>
        <h2 className="mb-3 mt-7 text-[18px] font-bold tracking-[-0.02em]">Common problems</h2>
        <div className="space-y-2">
          {(PROBLEMS[t.id] ?? []).map((p) => (
            <button key={p} type="button" onClick={() => ask(p)} className="press flex min-h-[56px] w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 text-left shadow-sm">
              <Icon name="sparkle" className="h-4 w-4 shrink-0 text-accent-amber" fill /><span className="flex-1 text-[14px] font-semibold">{p}</span><span className="text-[12px] font-semibold text-sky-deep">Ask UC AI</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
