"use client";
import Icon from "./Icon";
import Sheet from "./Sheet";
import { Reminder, dueDate, removeReminder, useReminders } from "../lib/reminders";
import { downloadIcs } from "../lib/ics";

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
function left(r: Reminder) {
  const n = Math.ceil((+dueDate(r) - Date.now()) / 86400000);
  return n > 1 ? `in ${n} days` : n === 1 ? "tomorrow" : n === 0 ? "today" : "was due";
}

export default function RemindersSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const list = useReminders();
  return (
    <Sheet open={open} onClose={onClose} label="My reminders" height="min(78%, 640px)">
      <header className="flex items-center justify-between border-b border-line px-4 pb-3 pt-1">
        <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-[-0.01em]"><Icon name="bell" className="h-5 w-5" />My reminders</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="press flex h-10 w-10 items-center justify-center rounded-full border border-line"><Icon name="close" className="h-4 w-4" /></button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {list.length === 0 ? (
          <div className="py-10 text-center text-[14px] text-ink-soft">
            <Icon name="bell" className="mx-auto mb-2 h-8 w-8 opacity-40" />
            No reminders yet. After you see booking steps in UC AI, tap <b>Add reminder</b> and it will show up here.
          </div>
        ) : (
          <ul className="space-y-2">
            {list.map((r) => (
              <li key={r.id} className="rounded-2xl border border-line bg-white p-3 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-sky text-sky-deep"><Icon name="bell" className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1">
                    <b className="block text-[14px] leading-5">Check: {r.name}</b>
                    <span className="block text-[12.5px] leading-4 text-ink-soft">{fmt(dueDate(r))} · {left(r)}</span>
                    <span className="mt-0.5 block text-[12px] leading-4 text-ink-soft">{r.why}</span>
                  </div>
                </div>
                <div className="mt-2 flex gap-2 pl-12">
                  <button type="button" onClick={() => downloadIcs(`Check: ${r.name}`, `Reminder you set in UC AI: ${r.why}. Open UC AI to see what ${r.name} covers.`, Math.max(0, Math.ceil((+dueDate(r) - Date.now()) / 86400000)))} className="press min-h-[38px] rounded-full border border-line px-3 text-[12.5px] font-semibold">Add to calendar again</button>
                  <button type="button" onClick={() => removeReminder(r.id)} className="press min-h-[38px] rounded-full bg-danger-bg px-3 text-[12.5px] font-semibold text-danger">Remove</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-[11.5px] leading-4 text-ink-soft">Reminders are saved only in this browser. Removing one here does not delete an event you already added to your phone calendar.</p>
      </div>
    </Sheet>
  );
}
