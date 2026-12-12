"use client";
import { useEffect, useState } from "react";
import Home from "../components/Home";
import Services from "../components/Services";
import ChatSheet from "../components/ChatSheet";
import Icon from "../components/Icon";

export default function Page() {
  const [tab, setTab] = useState<"home" | "services">("home");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<{ text: string; nonce: number } | null>(null);

  const ask = (text: string) => { setQuery(text ? { text, nonce: Date.now() } : null); setOpen(true); };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) ask(q.slice(0, 300));
  }, []);

  return (
    <div className="mx-auto flex h-dvh max-w-[430px] flex-col bg-surface shadow-xl">
      <div key={tab} className="anim-tab min-h-0 flex-1 overflow-y-auto" style={{ WebkitOverflowScrolling: "touch" }}>
        {tab === "home" ? <Home ask={ask} goServices={() => setTab("services")} /> : <Services ask={ask} />}
      </div>
      <nav className="relative border-t border-line bg-white" style={{ paddingBottom: "max(6px, env(safe-area-inset-bottom))" }} aria-label="Main">
        <div className="grid grid-cols-3 items-end">
          <button type="button" onClick={() => setTab("home")} aria-current={tab === "home"} className={`press flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${tab === "home" ? "text-ink" : "text-ink-soft"}`}><Icon name="home" className="h-5 w-5" />Home</button>
          <div className="flex justify-center">
            <button type="button" onClick={() => ask("")} aria-label="Ask SortIt" className="press -mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-ink text-accent-cyan shadow-[0_6px_18px_rgba(56,189,248,0.45)] ring-4 ring-white"><Icon name="sparkle" className="h-6 w-6" fill /></button>
          </div>
          <button type="button" onClick={() => setTab("services")} aria-current={tab === "services"} className={`press flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${tab === "services" ? "text-ink" : "text-ink-soft"}`}><Icon name="grid" className="h-5 w-5" />Services</button>
        </div>
      </nav>
      <ChatSheet open={open} onClose={() => setOpen(false)} query={query} />
    </div>
  );
}
