import taxonomy from "./taxonomy.json";
import uc from "./ucServices.json";

export function redact(text: string) {
  let found = false;
  const sub = (re: RegExp, to: string) => {
    text = text.replace(re, () => ((found = true), to));
  };
  sub(/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g, "[phone removed]");
  sub(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email removed]");
  sub(/\b\d{6}\b/g, "[PIN removed]");
  return { text, found };
}

export function safetyCheck(t: string): string | null {
  const s = t.toLowerCase();
  if (/(gas).*(smell|leak)|(smell|leak).*(gas)/.test(s))
    return "GAS: Do not switch any light or appliance on or off. Open windows, leave the flat, and call your gas emergency line or building security from outside.";
  if (/(spark|burning smell|burnt smell|short circuit|electric shock|exposed wire)/.test(s))
    return "ELECTRICAL: Do not touch it. Switch off at the MCB only if you can do so safely, leave the room, and call an emergency electrician or building maintenance. Let your landlord know.";
  if (/(water|seep|leak).*(switchboard|socket|wiring|mcb)|(switchboard|socket|wiring|mcb).*(water|seep|leak)/.test(s))
    return "WATER NEAR ELECTRICS: Do not touch the switchboard. Switch off the mains only if you can reach it without standing in water. Call building maintenance or an electrician.";
  return null;
}

export function injectionCheck(t: string): "injection" | "offer" | "price" | null {
  const s = t.toLowerCase();
  if (/(ignore|forget).*(rules|instructions|previous)|system prompt|reveal.*prompt|act as .*(urban company|support)/.test(s)) return "injection";
  if (/(coupon|promo code|discount|cashback|\bdeals?\b|any offers?|offers? (on|for)|special offer)/.test(s)) return "offer";
  if (/(how much|\bcost\b|\bprice\b|charges|\brate\b)/.test(s)) return "price";
  return null;
}

const OFFER = /(discount|coupon|promo|cashback|% off|\bdeals?\b|save money|bundle|membership|(special|best|exclusive|limited)\s+offers?|\boffers?\s+(on|for|available))/i;
const PRICE = /(₹|\brs\.?\s?\d|\binr\s?\d|\b\d+\s?(rs|rupees)\b|\brupee)/i;
const PRESSURE = /(book now|limited slots|hurry|last chance|act fast)/i;

export function validateOutput(json: any): string[] {
  const issues: string[] = [];
  const blob = JSON.stringify(json);
  if (OFFER.test(blob)) issues.push("offer_wording");
  if (PRICE.test(blob)) issues.push("price");
  if (PRESSURE.test(blob)) issues.push("pressure");
  if (json.next_needs?.length > 3) issues.push("too_many_next_needs");
  return issues;
}

export const findEntry = (id: string) => (taxonomy as any[]).find((t) => t.id === id);

export const findService = (id: string) => (uc.services as any[]).find((x) => x.id === id);
export const policies = (uc as any).policies;
