"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import BotCards from "./BotCards";

type Msg = { role: "user" | "bot"; text?: string; res?: any };

export default function ChatSheet({ open, onClose, query }: { open: boolean; onClose: () => void; query: { text: string; nonce: number } | null }) {
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [thread, setThread] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [vp, setVp] = useState<{ h: number; top: number } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const lastNonce = useRef<number>(-1);

  // mount / unmount with exit animation
  useEffect(() => {
    if (open) { setMounted(true); setLeaving(false); }
    else if (mounted) { setLeaving(true); const t = setTimeout(() => { setMounted(false); setLeaving(false); }, 180); return () => clearTimeout(t); }
  }, [open]); // eslint-disable-line

  // lock page scroll, track on-screen keyboard height
  useEffect(() => {
    if (!mounted) return;
    document.body.style.overflow = "hidden";
    const vv = window.visualViewport;
    const upd = () => {
      // only follow the visual viewport while the on-screen keyboard is open
      if (vv && vv.height < window.innerHeight - 120) setVp({ h: vv.height, top: vv.offsetTop });
      else setVp(null);
    };
    upd(); vv?.addEventListener("resize", upd); vv?.addEventListener("scroll", upd);
    return () => { document.body.style.overflow = ""; vv?.removeEventListener("resize", upd); vv?.removeEventListener("scroll", upd); };
  }, [mounted]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, loading]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || loading) return;
    const nextThread = [...thread, t];
    setThread(nextThread);
    setMsgs((m) => [...m, { role: "user", text: t }]);
    setInput(""); setLoading(true);
    const message = nextThread.join(". ").slice(-780);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message }) });
      const res = await r.json();
      setMsgs((m) => [...m, { role: "bot", res }]);
    } catch {
      setMsgs((m) => [...m, { role: "bot", res: { kind: "error", text: "Network problem. Please check your connection and try again." } }]);
    }
    setLoading(false);
  }

  // auto-send a prefilled question (quick chips, deep links)
  useEffect(() => {
    if (open && query && query.nonce !== lastNonce.current) {
      lastNonce.current = query.nonce;
      setMsgs([]); setThread([]);
      setTimeout(() => send(query.text), 280);
    }
  }, [open, query]); // eslint-disable-line

  function reset() { setMsgs([]); setThread([]); setInput(""); }

  if (!mounted) return null;
  return (
    <div className="fixed inset-0 z-50 mx-auto max-w-[430px]" style={vp ? { height: vp.h, top: vp.top, bottom: "auto" } : { height: "100dvh" }} role="dialog" aria-modal="true" aria-label="SortIt assistant">
      <div onClick={onClose} className={`absolute inset-0 bg-ink/40 backdrop-blur-sm ${leaving ? "anim-fade-out" : "anim-fade-in"}`} />
      <section className={`absolute inset-x-0 bottom-0 flex max-h-full flex-col rounded-t-3xl border-t border-line bg-white shadow-2xl ${leaving ? "anim-sheet-out" : "anim-sheet-in"}`} style={{ height: "min(92%, 780px)" }}>
        <div className="flex justify-center pb-1 pt-2.5"><span className="h-1 w-10 rounded-full bg-line" /></div>
        <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-accent-cyan bg-accent-sky text-sky-deep shadow-[0_4px_14px_rgba(56,189,248,0.35)]"><Icon name="sparkle" className="h-5 w-5" fill /></div>
            <div>
              <h1 className="text-[16px] font-semibold leading-tight">SortIt</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-eta-mint px-2 py-0.5 text-[11px] font-semibold text-eta-emerald"><span className="h-1.5 w-1.5 rounded-full bg-eta-emerald" />Independent helper, not Urban Company</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={reset} aria-label="Start a new chat" className="press flex h-10 w-10 items-center justify-center rounded-full border border-line"><Icon name="refresh" className="h-4 w-4" /></button>
            <button type="button" onClick={onClose} aria-label="Close" className="press flex h-10 w-10 items-center justify-center rounded-full border border-line"><Icon name="close" className="h-4 w-4" /></button>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-surface/70 px-4 py-4" style={{ WebkitOverflowScrolling: "touch" }}>
          <div className="anim-rise max-w-[88%] rounded-2xl rounded-tl-sm border border-accent-cyan bg-white px-4 py-3 text-[14px] leading-5 shadow-sm">
            Hi! Tell me what is going on in your rented home and I will help you work out what kind of job it is, who usually handles it, and how to prepare.
            <div className="mt-1 text-[11px] text-ink-soft">Please do not type phone numbers or addresses.</div>
          </div>
          {msgs.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="anim-rise flex justify-end"><div className="max-w-[84%] rounded-2xl rounded-tr-sm bg-ink px-4 py-3 text-[14px] leading-5 text-white shadow-sm">{m.text}</div></div>
            ) : (
              <BotCards key={i} res={m.res} onQuick={send} />
            )
          )}
          {loading && (
            <div className="anim-rise flex w-16 items-center justify-center gap-1 rounded-2xl rounded-tl-sm border border-line bg-white py-3" aria-label="SortIt is thinking"><span className="dot" /><span className="dot" /><span className="dot" /></div>
          )}
          <div ref={endRef} />
        </main>

        <footer className="border-t border-line bg-white px-4 pt-3" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-4 pr-1.5 focus-within:border-accent-cyan">
            <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Describe your problem" placeholder="Describe the problem at home..." className="min-h-[40px] w-full border-0 bg-transparent p-0 text-ink outline-none placeholder:text-ink-soft" enterKeyHint="send" autoComplete="off" />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send" className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white disabled:opacity-40"><Icon name="send" className="h-4 w-4" fill /></button>
          </form>
          <p className="mt-1.5 text-center text-[10.5px] text-ink-soft">Photo and voice input are coming in a later version.</p>
        </footer>
      </section>
    </div>
  );
}
