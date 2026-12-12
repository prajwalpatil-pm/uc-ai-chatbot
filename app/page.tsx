"use client";
import { useState } from "react";

export default function Home() {
  const [msg, setMsg] = useState("");
  const [res, setRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function send() {
    setLoading(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ message: msg }) });
      setRes(await r.json());
    } catch {
      setRes({ kind: "error", text: "Network problem. Please try again." });
    }
    setLoading(false);
  }
  const a = res?.answer;
  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">SortIt</h1>
      <p className="text-sm text-gray-600">Independent tool, not affiliated with Urban Company. Please don&apos;t type phone numbers or addresses.</p>
      <textarea className="mt-4 w-full rounded border p-2" rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Describe the problem in your rented home" />
      <button onClick={send} disabled={loading || !msg} className="mt-2 rounded bg-black px-4 py-2 text-white disabled:opacity-50">{loading ? "Thinking..." : "Sort it"}</button>

      {res?.kind === "emergency" && <div className="mt-4 rounded border-2 border-red-600 bg-red-50 p-3 font-semibold">{res.text}</div>}
      {["refusal", "static", "error", "scope", "help"].includes(res?.kind) && <div className="mt-4 rounded border p-3">{res.text}</div>}
      {res?.kind === "checklist" && <div className="mt-4 rounded border p-3"><b>What usually comes up in a new home</b><ul className="list-disc pl-5">{res.items.map((n: any) => <li key={n.item}>{n.item} <i className="text-sm">(Why am I seeing this? {n.why})</i></li>)}</ul></div>}
      {res?.kind === "abstain" && <div className="mt-4 rounded border p-3">{res.question}</div>}
      {res?.kind === "answer" && (
        <div className="mt-4 space-y-3">
          <div className="rounded border p-3"><b>Job:</b> {a.job_type.replaceAll("_", " ")} · <b>Urgency:</b> {a.urgency.replaceAll("_", " ")}</div>
          <div className="rounded border p-3"><b>Who usually handles it:</b> {a.owner.replaceAll("_", " ")}<br />{a.owner_basis}<br /><i className="text-sm">{res.caveat}</i></div>
          <div className="rounded border p-3"><b>What is reasonable</b><ul className="list-disc pl-5">{a.reasonable_expectations.map((x: string) => <li key={x}>{x}</li>)}</ul></div>
          <div className="rounded border p-3"><b>Before the visit</b><ul className="list-disc pl-5">{a.prep_checklist.map((x: string) => <li key={x}>{x}</li>)}</ul></div>
          {res.handoff && (
            <div className="rounded border p-3">
              <b>{res.handoff.mode === "optional" ? "If you decide to arrange it yourself" : "Urban Company services that match"}</b>
              {res.handoff.services.map((x: any) => (
                <div key={x.id} className="mt-2 rounded bg-gray-50 p-2">
                  <a className="font-semibold text-blue-700 underline" href={x.url} target="_blank" rel="noreferrer">{x.name}</a>
                  <div className="text-xs text-gray-500">{x.category}</div>
                  {x.note && <div className="mt-1 text-sm"><i>{x.note}</i></div>}
                  {x.steps.length > 0 && (
                    <ol className="mt-1 list-decimal pl-5 text-sm">
                      {x.steps.map((st: any, i: number) => (<li key={i}>{st.action}{st.asks.length > 0 && <span className="text-gray-500"> (asks: {st.asks.join("; ")})</span>}</li>))}
                    </ol>
                  )}
                </div>
              ))}
              <p className="mt-2 text-xs text-gray-600">{res.handoff.gateNote}</p>
            </div>
          )}
          {a.next_needs.length > 0 && <div className="rounded border p-3"><b>What usually comes next</b><ul className="list-disc pl-5">{a.next_needs.map((n: any) => <li key={n.item}>{n.item} <i className="text-sm">(Why am I seeing this? {n.why})</i></li>)}</ul></div>}
        </div>
      )}
    </main>
  );
}
