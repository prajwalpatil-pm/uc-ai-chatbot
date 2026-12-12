"use client";
import Icon from "./Icon";
import uc from "../lib/ucServices.json";

const CHIPS = ["My tap keeps dripping", "AC is not cooling", "Damp patch on my wall", "Cockroaches in the kitchen", "Geyser is not heating", "A switch is loose"];

export default function Home({ ask, goServices }: { ask: (t: string) => void; goServices: () => void }) {
  const cats = Array.from(new Set((uc.services as any[]).map((s) => s.category)));
  return (
    <div className="px-4 pb-6 pt-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-accent-cyan"><Icon name="sparkle" className="h-4 w-4" fill /></div>
          <span className="text-[18px] font-bold tracking-tight">SortIt</span>
        </div>
        <span className="rounded-full bg-eta-mint px-2.5 py-1 text-[11px] font-semibold text-eta-emerald">For renters</span>
      </div>

      <section className="anim-rise relative overflow-hidden rounded-3xl bg-ink p-5 text-white">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent-cyan/20 blur-2xl" />
        <p className="text-[12px] font-semibold uppercase tracking-wide text-accent-cyan">New home, new problems</p>
        <h1 className="mt-1 text-[24px] font-bold leading-[30px] tracking-tight">Not sure what is wrong, or who should fix it?</h1>
        <p className="mt-2 text-[14px] leading-5 text-white/75">Describe it in your own words. SortIt tells you what kind of job it is, who usually handles it, and how to get ready.</p>
        <button type="button" onClick={() => ask("")} className="press mt-4 flex min-h-[48px] items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-ink shadow-[0_4px_14px_rgba(56,189,248,0.35)]">
          <Icon name="sparkle" className="h-4 w-4 text-accent-amber" fill /> Describe the problem
        </button>
      </section>

      <h2 className="mb-2 mt-6 text-[16px] font-semibold">Try one of these</h2>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {CHIPS.map((c, i) => (
          <button key={c} type="button" onClick={() => ask(c)} style={{ animationDelay: `${i * 40}ms` }} className="anim-rise press min-h-[44px] shrink-0 rounded-full border border-line bg-white px-4 text-[13px] font-medium shadow-sm">{c}</button>
        ))}
      </div>

      <button type="button" onClick={() => ask("I just moved into a rented flat. What usually comes up in the first couple of months?")} className="press anim-rise mt-5 flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-sm">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-sky text-sky-deep"><Icon name="home" className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1"><div className="text-[14px] font-semibold">Just moved in?</div><div className="text-[12px] text-ink-soft">See what a rented home usually needs, and why.</div></div>
        <Icon name="chevron" className="h-4 w-4 -rotate-90 text-ink-soft" />
      </button>

      <div className="mb-2 mt-6 flex items-center justify-between"><h2 className="text-[16px] font-semibold">What Urban Company covers</h2><button type="button" onClick={goServices} className="press min-h-[40px] px-1 text-[13px] font-semibold text-sky-deep">See all</button></div>
      <div className="grid grid-cols-2 gap-2">
        {cats.slice(0, 6).map((c) => (
          <button key={c} type="button" onClick={goServices} className="press rounded-2xl bg-tile p-3 text-left text-[13px] font-semibold leading-snug">{c.replace(/\(.*\)/, "").trim()}</button>
        ))}
      </div>
      <p className="mt-6 text-center text-[11px] leading-4 text-ink-soft">SortIt is an independent prototype and is not affiliated with Urban Company. It never books, never messages anyone, and never shows prices or offers.</p>
    </div>
  );
}
