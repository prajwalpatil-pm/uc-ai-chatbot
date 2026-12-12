"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import Mascot from "./Mascot";
import Sheet from "./Sheet";
import BotCards from "./BotCards";
import { useReminders } from "../lib/reminders";
import { getLast, setLast, clearLast, Last } from "../lib/last";

type Msg = { role: "user" | "bot"; text?: string; res?: any };
const STARTERS = ["Just moved in?", "AC not cooling", "Plumber needed", "Home cleaning", "Salon at home"];

export default function ChatSheet({ open, onClose, query, onBell }: { open: boolean; onClose: () => void; onBell: () => void; query: { text: string; nonce: number } | null }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const rem = useReminders();
  const [last, setLastState] = useState<Last | null>(null);
  useEffect(() => { if (open) setLastState(getLast()); }, [open, msgs.length]);
  const endRef = useRef<HTMLDivElement>(null);
  const lastNonce = useRef<number>(-1);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, loading]);

  async function send(text: string, base?: Msg[]) {
    const t = text.trim();
    if (!t || loading) return;
    const history = [...(base ?? msgs), { role: "user" as const, text: t }];
    setMsgs(history);
    setInput(""); setLoading(true);
    const messages = history.map((m) => ({ role: m.role === "user" ? "user" : "assistant", text: m.role === "user" ? m.text : (m.res?.text ?? "") })).filter((m) => m.text);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages }) });
      const res = await r.json();
      setMsgs((m) => [...m, { role: "bot", res }]);
      const nm = res?.guide?.services?.[0]?.name; if (nm) setLast(String(nm).split("/")[0].replace(/\s*\(.*?\)\s*/g, " ").trim());
    } catch {
      setMsgs((m) => [...m, { role: "bot", res: { kind: "error", text: "Network problem. Please check your connection and try again." } }]);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (open && query && query.nonce !== lastNonce.current) {
      lastNonce.current = query.nonce;
      setMsgs([]);
      setTimeout(() => send(query.text, []), 280);
    }
  }, [open, query]); // eslint-disable-line

  const soon = (what: string) => { setToast(`${what} is coming in a later version`); setTimeout(() => setToast(""), 2200); };
  const reset = () => { setMsgs([]); setInput(""); };

  return (
    <Sheet open={open} onClose={onClose} label="UC AI Assistant" height="min(88%, 780px)">
      <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-accent-cyan bg-accent-sky shadow-[0_4px_14px_rgba(56,189,248,0.35)]"><Mascot className="h-full w-full scale-110" /></div>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-[16px] font-semibold leading-tight tracking-[-0.01em]">UC AI Assistant</h1>
            <span role="status" className="inline-flex items-center gap-1.5 self-start rounded-full bg-eta-mint px-2 py-0.5 text-[11px] font-semibold text-eta-emerald"><span className="h-1.5 w-1.5 rounded-full bg-eta-emerald" />Online • Guides, never books</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={onBell} aria-label={`My reminders, ${rem.length}`} className="press relative flex h-10 w-10 items-center justify-center rounded-full border border-line"><Icon name="bell" className="h-4 w-4" />{rem.length > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-ink px-1 text-[9px] font-bold text-white">{rem.length}</span>}</button>
          <button type="button" onClick={reset} aria-label="Start a new chat" className="press flex h-10 w-10 items-center justify-center rounded-full border border-line"><Icon name="refresh" className="h-4 w-4" /></button>
          <button type="button" onClick={onClose} aria-label="Close UC AI Assistant" className="press flex h-10 w-10 items-center justify-center rounded-full border border-line"><Icon name="close" className="h-4 w-4" /></button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-surface/70 px-4 py-4" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="anim-rise max-w-[88%] rounded-2xl rounded-tl-sm border border-accent-cyan bg-surface px-4 py-3 text-[14px] leading-5 shadow-sm">
          Hi! What help do you need today?
        </div>
        {msgs.length === 0 && last && (
          <div className="anim-rise flex max-w-[92%] items-center gap-2 rounded-2xl border border-line bg-white p-2 pl-3 shadow-sm">
            <Icon name="history" className="h-4 w-4 shrink-0 text-sky-deep" />
            <button type="button" onClick={() => send(`I need ${last.name} again`)} className="press min-h-[40px] flex-1 text-left text-[13px] font-semibold">Need {last.name} again?</button>
            <button type="button" onClick={() => { clearLast(); setLastState(null); }} aria-label="Forget this" className="press flex h-9 w-9 items-center justify-center text-ink-soft"><Icon name="close" className="h-4 w-4" /></button>
          </div>
        )}
        {msgs.length === 0 && (
          <div className="anim-rise flex flex-wrap gap-2">
            {STARTERS.map((q) => <button key={q} type="button" onClick={() => send(q === "Just moved in?" ? "I just moved into a new home" : q)} className="press min-h-[40px] rounded-full border border-line bg-white px-3 text-[13px] font-medium">{q}</button>)}
          </div>
        )}
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="anim-rise flex justify-end"><div className="max-w-[84%] rounded-2xl rounded-tr-sm bg-ink px-4 py-3 text-[14px] leading-5 text-white shadow-sm">{m.text}</div></div>
          ) : (
            <BotCards key={i} res={m.res} onQuick={send} />
          )
        )}
        {loading && <div className="anim-rise flex w-16 items-center justify-center gap-1 rounded-2xl rounded-tl-sm border border-line bg-white py-3" aria-label="UC AI is thinking"><span className="dot" /><span className="dot" /><span className="dot" /></div>}
        <div ref={endRef} />
      </main>

      <footer className="relative border-t border-line bg-white px-4 pt-3" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
        {toast && <div role="status" className="anim-rise absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[12px] font-semibold text-white">{toast}</div>}
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-1.5 rounded-full border border-line bg-surface py-1.5 pl-4 pr-1.5 focus-within:border-accent-cyan">
          <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Describe your issue" placeholder="Describe your issue or upload a photo..." className="min-h-[40px] w-full min-w-0 border-0 bg-transparent p-0 text-ink outline-none placeholder:text-ink-soft" enterKeyHint="send" autoComplete="off" />
          <button type="button" onClick={() => soon("Photo upload")} aria-label="Upload photo (coming soon)" className="press flex h-9 w-9 shrink-0 items-center justify-center text-ink-soft"><Icon name="camera" className="h-5 w-5" /></button>
          {input.trim() ? (
            <button type="submit" disabled={loading} aria-label="Send" className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white disabled:opacity-40"><Icon name="send" className="h-4 w-4" fill /></button>
          ) : (
            <button type="button" onClick={() => soon("Voice input")} aria-label="Voice input (coming soon)" className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-sky text-sky-deep"><Icon name="mic" className="h-5 w-5" /></button>
          )}
        </form>
      </footer>
    </Sheet>
  );
}
