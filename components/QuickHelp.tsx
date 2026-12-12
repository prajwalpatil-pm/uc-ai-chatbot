"use client";
import Icon from "./Icon";
import { SERVICES } from "./ServiceSheet";

export default function QuickHelp({ ask, back }: { ask: (t: string) => void; back: () => void }) {
  const s = SERVICES.find((x) => x.id === "svc_35");
  const steps = ((s?.verified_steps ?? []) as { action: string; asks?: string[] }[]).slice(0, 5);
  return (
    <div className="pb-6">
      <header className="flex items-center gap-3 px-4 pb-3" style={{ paddingTop: "max(14px, env(safe-area-inset-top))" }}>
        <button type="button" onClick={back} aria-label="Back" className="press flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white"><Icon name="back" className="h-5 w-5" /></button>
        <h1 className="text-[20px] font-bold tracking-[-0.02em]">Quick help</h1>
      </header>
      <div className="px-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink to-sky-deep p-5 text-white">
          <Icon name="bolt" className="absolute -right-2 -top-2 h-24 w-24 text-accent-cyan/25" fill />
          <span className="inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">InstaHelp by Urban Company</span>
          <h2 className="mt-3 text-[22px] font-bold leading-7 tracking-[-0.02em]">Small jobs, short visits</h2>
          <p className="mt-1 max-w-[85%] text-[13px] leading-[18px] text-white/80">{s?.description ?? "For small tasks around the home, as listed on Urban Company's public page."}</p>
        </div>
        {s?.note && <p className="mt-3 rounded-xl bg-tile px-3 py-2 text-[13px] text-ink-soft">{s.note}</p>}
        <h3 className="mb-2 mt-5 text-[12px] font-bold uppercase tracking-wide text-ink-soft">What the public page shows</h3>
        <ol className="space-y-2">
          {steps.map((st, i) => (
            <li key={i} className="anim-rise flex gap-3 rounded-2xl border border-line bg-white p-3" style={{ animationDelay: `${i * 50}ms` }}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">{i + 1}</span>
              <span className="text-[13px] leading-5">{st.action}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[12px] text-ink-soft">Address, login and payment screens appear after you log in. They are not visible publicly, so this app does not describe them.</p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => ask("Is my small job something Urban Company's quick help covers, like hanging a frame or fixing a loose switch?")} className="press flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-ink text-[14px] font-semibold text-white"><Icon name="sparkle" className="h-4 w-4 text-accent-cyan" fill />Ask UC AI</button>
          {s?.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="press flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-line bg-white text-[14px] font-semibold">Open on UC<Icon name="external" className="h-4 w-4" /></a>}
        </div>
      </div>
    </div>
  );
}
