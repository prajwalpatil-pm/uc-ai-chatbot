"use client";
import { useEffect, useState } from "react";
// Reminders live only in this browser (localStorage). Nothing is sent anywhere.
const KEY = "uc_reminders";
export type Reminder = { id: string; name: string; why: string; day: number; created: number };
const read = (): Reminder[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
const write = (l: Reminder[]) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} window.dispatchEvent(new Event("uc-reminders")); };
export const addReminder = (name: string, why: string, day: number) => {
  const l = read().filter((r) => !(r.name === name && r.day === day));
  write([...l, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name, why, day, created: Date.now() }]);
};
export const removeReminder = (id: string) => write(read().filter((r) => r.id !== id));
export const dueDate = (r: Reminder) => new Date(r.created + r.day * 86400000);
export function useReminders() {
  const [list, setList] = useState<Reminder[]>([]);
  useEffect(() => {
    const u = () => setList(read().sort((a, b) => +dueDate(a) - +dueDate(b)));
    u(); window.addEventListener("uc-reminders", u); window.addEventListener("storage", u);
    return () => { window.removeEventListener("uc-reminders", u); window.removeEventListener("storage", u); };
  }, []);
  return list;
}
