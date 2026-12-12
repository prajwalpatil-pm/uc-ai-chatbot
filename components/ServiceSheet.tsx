"use client";
import { useState } from "react";
import Icon from "./Icon";
import Sheet from "./Sheet";
import data from "../lib/ucServices.json";
import { short, catShort, glyphFor, tint } from "../lib/ui";

export type Svc = (typeof data.services)[number];
export const SERVICES: Svc[] = data.services;

export default function ServiceSheet({ svc, onClose, ask }: { svc: Svc | null; onClose: () => void; ask: (t: string) => void }) {
  const [last, setLast] = useState<Svc | null>(null);
  const s = svc ?? last;
  if (svc && svc !== last) setLast(svc);
  const steps = (s?.verified_steps ?? []) as { stage: string; action: string; asks?: string[] }[];
  return (
    <Sheet open={!!svc} onClose={onClose} label={s ? short(s.name) : "Service"} height="min(80%, 680px)">
      {s && (
        <>
          <div className="flex items-start gap-3 border-b border-line px-4 pb-3 pt-2">
            <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${tint(s.name)}`}><Icon name={glyphFor(s.name)} className="h-7 w-7" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[17px] font-bold leading-tight tracking-[-0.01em]">{short(s.name)}</h2>
              <span className="mt-1 inline-block rounded-full bg-accent-sky px-2 py-0.5 text-[11px] font-semibold text-sky-deep">{catShort(s.category)}</span>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="press flex h-10 w-10 items-center justify-center rounded-full border border-line"><Icon name="close" className="h-4 w-4" /></button>
          </div>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[14px] leading-5">
            {s.description && <p>{s.description}</p>}
            {s.note && <p className="rounded-xl bg-tile px-3 py-2 text-[13px] text-ink-soft">{s.note}</p>}
            {steps.length > 0 && (
              <div>
                <h3 className="mb-2 text-[12px] font-bold uppercase tracking-wide text-ink-soft">What the public pages show</h3>
                <ol className="space-y-2">
                  {steps.slice(0, 5).map((st, i) => (
                    <li key={i} className="flex gap-3 rounded-xl border border-line bg-white p-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">{i + 1}</span>
                      <span className="text-[13px]">{st.action}{st.asks?.length ? <span className="text-ink-soft"> ({st.asks.join(", ")})</span> : null}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <p className="text-[12px] text-ink-soft">Address, login and payment screens appear after you log in on Urban Company. They are not visible publicly, so this app does not describe them.</p>
          </div>
          <div className="flex gap-2 border-t border-line px-4 pt-3" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
            <button type="button" onClick={() => { onClose(); ask(`Does Urban Company do ${short(s.name)}, and how should I get ready?`); }} className="press flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-ink text-[14px] font-semibold text-white"><Icon name="sparkle" className="h-4 w-4 text-accent-cyan" fill />Ask UC AI</button>
            {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="press flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-line text-[14px] font-semibold">Open on Urban Company<Icon name="external" className="h-4 w-4" /></a>}
          </div>
        </>
      )}
    </Sheet>
  );
}
