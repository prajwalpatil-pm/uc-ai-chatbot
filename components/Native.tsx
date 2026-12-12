"use client";
import Icon from "./Icon";
import { SERVICES, Svc } from "./ServiceSheet";
import { short, glyphFor, tint } from "../lib/ui";

export default function Native({ ask, openSvc }: { ask: (t: string) => void; openSvc: (s: Svc) => void }) {
  const items = SERVICES.filter((s) => ["svc_32", "svc_33", "svc_34"].includes(s.id));
  return (
    <div className="pb-6">
      <div className="px-4 pb-4" style={{ paddingTop: "max(16px, env(safe-area-inset-top))" }}>
        <div className="mb-3 text-[22px] font-extrabold tracking-[-0.04em]">UC</div>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-deep to-ink p-5 text-white">
          <img src="/img/lock.webp" alt="" className="absolute -right-6 -top-2 h-40 w-40 rounded-full object-cover opacity-80 [mask-image:radial-gradient(circle,#000_40%,transparent_72%)]" />
          <span className="inline-flex rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">Native by Urban Company</span>
          <h1 className="mt-3 max-w-[65%] text-[24px] font-bold leading-[30px] tracking-[-0.03em]">Smart devices for your home</h1>
          <p className="mt-1 max-w-[65%] text-[13px] leading-[18px] text-white/80">Water purifier, smart lock and more, as listed publicly.</p>
        </div>
      </div>
      <div className="px-4">
        <div className="space-y-3">
          {items.map((s) => (
            <button key={s.id} type="button" onClick={() => openSvc(s)} className="press flex w-full items-center gap-4 rounded-3xl border border-line bg-white p-4 text-left shadow-sm">
              <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${tint(s.name)}`}><Icon name={glyphFor(s.name)} className="h-8 w-8" /></span>
              <span className="min-w-0 flex-1"><b className="block text-[15px] leading-5">{short(s.name)}</b><span className="mt-0.5 line-clamp-2 text-[12.5px] leading-[17px] text-ink-soft">{s.description}</span></span>
              <Icon name="chevron" className="h-4 w-4 -rotate-90 text-ink-soft" />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => ask("Is a smart lock or water purifier from Urban Company worth considering in a rented home?")} className="press mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[14px] font-semibold text-white"><Icon name="sparkle" className="h-4 w-4 text-accent-cyan" fill />Ask UC AI about renting with smart devices</button>
        <p className="mt-4 text-center text-[11px] leading-4 text-ink-soft">No prices or offers are shown here. Check Urban Company for current details.</p>
      </div>
    </div>
  );
}
