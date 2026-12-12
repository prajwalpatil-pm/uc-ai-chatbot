"use client";
import { useEffect, useState } from "react";
import Home from "../components/Home";
import Services from "../components/Services";
import QuickHelp from "../components/QuickHelp";
import Native from "../components/Native";
import ChatSheet from "../components/ChatSheet";
import ServiceSheet, { Svc } from "../components/ServiceSheet";
import Icon from "../components/Icon";
import Mascot from "../components/Mascot";

type Screen = "home" | "quick" | "services" | "native";

export default function Page() {
  const [screen, setScreen] = useState<Screen>("home");
  const [hub, setHub] = useState("repairs");
  const [open, setOpen] = useState(false);
  const [svc, setSvc] = useState<Svc | null>(null);
  const [query, setQuery] = useState<{ text: string; nonce: number } | null>(null);

  const ask = (text: string) => { setSvc(null); setQuery(text ? { text, nonce: Date.now() } : null); setOpen(true); };
  const go = (to: string, tab?: string) => { if (tab) setHub(tab); setScreen(to as Screen); };

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const s = p.get("screen"); if (s === "quick" || s === "services" || s === "native") setScreen(s);
    const tab = p.get("tab"); if (tab) setHub(tab);
    const q = p.get("q"); if (q) ask(q.slice(0, 300));
  }, []);

  const item = (id: Screen, label: string, icon: string) => (
    <button type="button" onClick={() => setScreen(id)} aria-current={screen === id ? "page" : undefined} className={`press flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors duration-150 ${screen === id ? "text-ink" : "text-ink-soft"}`}>
      <Icon name={icon} className="h-[22px] w-[22px]" stroke={screen === id ? 2.2 : 1.8} />{label}
    </button>
  );

  return (
    <div className="mx-auto flex h-dvh max-w-[430px] flex-col bg-surface shadow-xl">
      <div key={screen + (screen === "services" ? hub : "")} className="anim-tab min-h-0 flex-1 overflow-y-auto" style={{ WebkitOverflowScrolling: "touch" }}>
        {screen === "home" && <Home ask={ask} go={go} openSvc={setSvc} />}
        {screen === "quick" && <QuickHelp ask={ask} back={() => setScreen("home")} />}
        {screen === "services" && <Services ask={ask} openSvc={setSvc} initialTab={hub} />}
        {screen === "native" && <Native ask={ask} openSvc={setSvc} />}
      </div>
      <nav className="relative border-t border-line bg-white" style={{ paddingBottom: "max(6px, env(safe-area-inset-bottom))" }} aria-label="Main">
        <div className="grid grid-cols-5 items-end">
          {item("home", "Home", "home")}
          {item("quick", "Quick help", "bolt")}
          <div className="flex justify-center">
            <button type="button" onClick={() => ask("")} aria-label="Open UC AI assistant" className="press -mt-6 flex flex-col items-center gap-0.5">
              <span className="anim-pulse flex h-[58px] w-[58px] items-center justify-center rounded-full bg-white shadow-[0_6px_18px_rgba(56,189,248,0.5)] ring-4 ring-white"><Mascot className="h-full w-full" /></span>
              <span className="text-[10.5px] font-bold text-ink">UC AI</span>
            </button>
          </div>
          {item("services", "Services", "grid")}
          {item("native", "Native", "devices")}
        </div>
      </nav>
      <ServiceSheet svc={svc} onClose={() => setSvc(null)} ask={ask} />
      <ChatSheet open={open} onClose={() => setOpen(false)} query={query} />
    </div>
  );
}
