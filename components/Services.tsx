"use client";
import { useState } from "react";
import Icon from "./Icon";
import uc from "../lib/ucServices.json";

export default function Services({ ask }: { ask: (t: string) => void }) {
  const groups: Record<string, any[]> = {};
  (uc.services as any[]).forEach((s) => (groups[s.category] ??= []).push(s));
  const [open, setOpen] = useState<string | null>(Object.keys(groups)[0] ?? null);
  return (
    <div className="px-4 pb-6 pt-5">
      <h1 className="text-[24px] font-bold tracking-tight">Services</h1>
      <p className="mb-4 mt-1 text-[13px] text-ink-soft">What Urban Company lists on its public pages. No prices or offers are shown here.</p>
      <div className="space-y-2">
        {Object.entries(groups).map(([cat, items], gi) => (
          <div key={cat} className="anim-rise rounded-2xl border border-line bg-white shadow-sm" style={{ animationDelay: `${gi * 40}ms` }}>
            <button type="button" onClick={() => setOpen(open === cat ? null : cat)} aria-expanded={open === cat} className="press flex min-h-[52px] w-full items-center justify-between px-4 text-left">
              <span className="text-[14px] font-semibold">{cat.replace(/\(.*\)/, "").trim()}</span>
              <span className="flex items-center gap-2 text-[12px] text-ink-soft">{items.length}<Icon name="chevron" className={`h-4 w-4 transition-transform duration-200 ${open === cat ? "rotate-180" : ""}`} /></span>
            </button>
            <div className="acc" data-open={open === cat}><div><ul className="divide-y divide-line px-4 pb-2">
              {items.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0"><div className="text-[13.5px] font-medium leading-tight">{s.name}</div>{s.note && <div className="mt-0.5 line-clamp-2 text-[11.5px] text-ink-soft">{s.note}</div>}</div>
                  <button type="button" onClick={() => ask(`Does Urban Company do ${s.name}?`)} className="press min-h-[40px] shrink-0 rounded-full bg-accent-sky px-3 text-[12px] font-semibold text-sky-deep">Ask SortIt</button>
                </li>
              ))}
            </ul></div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
