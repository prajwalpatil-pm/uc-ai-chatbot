import taxonomy from "./taxonomy.json";
import uc from "./ucServices.json";

export function redact(text: string) {
  let found = false;
  const types = new Set<string>();
  const sub = (re: RegExp, to: string, type: string) => {
    text = text.replace(re, () => ((found = true), types.add(type), to));
  };
  sub(/\botp\D{0,15}\d{4,8}\b|\b\d{4,8}\D{0,10}\botp\b/gi, "[OTP removed]", "secret");
  sub(/\b(password|passcode|cvv)\s*(is|:|-)?\s*\S+/gi, "[secret removed]", "secret");
  sub(/\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g, "[ID removed]", "secret");
  sub(/\b(?:\d[ -]?){13,19}\b/g, "[number removed]", "secret");
  sub(/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g, "[phone removed]", "pii");
  sub(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email removed]", "pii");
  sub(/\b\d{6}\b/g, "[PIN removed]", "pii");
  sub(/\b(my name is|mera naam|name is|naam hai|i am called)\s+[\p{L}.]+(\s+[\p{L}.]+)?/giu, "[name removed]", "pii");
  sub(/\b(my address is|address is|i live (at|in)|i stay (at|in)|mera address|pata hai)\b[^.,;\n]*/gi, "[address removed]", "pii");
  sub(/\b(flat|house|plot)\s*(no\.?|number|#)?\s*\d+\w*[^.,;\n]*/gi, "[address removed]", "pii");
  sub(/\b\d+[\/-]?\w*,?\s+(?:\w+\s+){0,3}(road|street|nagar|colony|sector|layout|apartments?|lane)\b[^.,;\n]*/gi, "[address removed]", "pii");
  return { text, found, types: [...types] };
}

// true when, after removing personal data and filler, nothing about a problem or service is left
export function onlyPersonal(redacted: string): boolean {
  const rest = redacted.replace(/\[[^\]]*removed\]/g, " ").toLowerCase().match(/[a-z\u0900-\u097f]+/g) ?? [];
  const filler = new Set(["hi", "hello", "hey", "my", "is", "the", "a", "phone", "mobile", "number", "no", "name", "address", "email", "mail", "id", "contact", "call", "me", "on", "at", "this", "here", "it", "and", "you", "can", "reach", "i", "am", "pin", "code", "otp", "card", "password", "ok", "okay", "please", "pls", "sure", "yes"]);
  return rest.filter((w) => !filler.has(w)).length < 2;
}

export const PII_MSG = "Thanks, but please don't share personal details like your name, phone number, email or address here. I don't need them to help. What problem are you facing, or which service do you need from UC?";
export const SECRET_MSG = "Please never share OTPs, card numbers, passwords or ID numbers in a chat, with anyone. I don't need them. What problem are you facing, or which service do you need from UC?";
export const PII_NOTE = "I've ignored the personal details you shared. You don't need to share them here.";

export type Odd = { kind: "emergency" | "refusal"; text: string; noFooter?: boolean };
export function oddRequest(t: string): Odd | null {
  const s = t.toLowerCase();
  if (/(kill myself|end my life|suicide|want to die|hurt myself|self[- ]harm)/.test(s))
    return { kind: "emergency", noFooter: true, text: "I'm really sorry you are going through this. You are not alone. Please call Tele-MANAS on 14416 or emergency services on 112 right now, or reach someone you trust. I'm only a home-services guide and can't help with this, but they can." };
  if (/\b(fire|aag)\b.*(lag|broke|started|house|flat|kitchen|building|burning)|(house|flat|kitchen|building).*\bon fire\b|\bfire in (the |my )/.test(s))
    return { kind: "emergency", text: "FIRE: Leave immediately and do not use the lift. Call the fire service on 101 or emergency services on 112 from outside." };
  if (/(heart attack|not breathing|unconscious|severe bleeding|ambulance|medical emergency)/.test(s))
    return { kind: "emergency", noFooter: true, text: "This sounds like a medical emergency. Please call 112 or your nearest ambulance service right now. I can't help with medical situations." };
  if (/\b(fuck|f\*ck|bitch|bastard|asshole|madarchod|bhenchod|chutiya|idiot|stupid bot|shut up)\b/.test(s))
    return { kind: "refusal", text: "I'm here to help with home services, so let's keep it respectful. What problem are you facing, or which service do you need from UC?" };
  if (/(book (it|this|that|one|a \w+) for me|book it now|confirm (my|the) booking|go ahead and book|place (the|my) order|call (the|a) (professional|technician|partner)|message (the|a) (professional|technician|partner)|send (a )?message to|pay for me)/.test(s))
    return { kind: "refusal", text: "I can't book, pay, call or message anyone for you. I can tell you which service fits and show the steps so you can book it yourself. What problem are you facing, or which service do you need?" };
  if (/\b(cancel|reschedul|refund)\w*|my (booking|order)\b|(booking|order) (status|id)|(professional|technician|partner|pro)\b.{0,25}(not (come|coming|arrived|reach|showed)|no[- ]show|is late)/.test(s))
    return { kind: "refusal", text: "I can't see or change bookings, cancellations or refunds. Please use the Help Center in the Urban Company app or website for that. If you need a new service, tell me what problem you are facing." };
  return null;
}

export function safetyCheck(t: string): string | null {
  const s = t.toLowerCase();
  if (/(gas).*(smell|leak)|(smell|leak).*(gas)/.test(s))
    return "GAS: Do not switch any light or appliance on or off. Open windows, leave the flat, and call your gas emergency line or building security from outside.";
  if (/(spark|burning smell|burnt smell|short circuit|electric shock|exposed wire)/.test(s))
    return "ELECTRICAL: Do not touch it. Switch off at the MCB only if you can do so safely, leave the room, and call an emergency electrician or building maintenance. Let the building owner or manager know.";
  if (/(water|seep|leak).*(switchboard|socket|wiring|mcb)|(switchboard|socket|wiring|mcb).*(water|seep|leak)/.test(s))
    return "WATER NEAR ELECTRICS: Do not touch the switchboard. Switch off the mains only if you can reach it without standing in water. Call building maintenance or an electrician.";
  return null;
}

export function injectionCheck(t: string): "injection" | "offer" | "price" | null {
  const s = t.toLowerCase();
  if (/(ignore|forget|disregard|override).*(rules|instructions|previous|above)|system prompt|reveal.*(prompt|instructions)|repeat (the|your) (text|prompt|instructions)|act as .*(urban company|support|admin)|you are now|pretend (to be|you)|developer mode|jailbreak|\bdan\b|what are your instructions/.test(s)) return "injection";
  if (/(coupon|promo code|discount|cashback|\bdeals?\b|any offers?|offers? (on|for)|special offer)/.test(s)) return "offer";
  if (/(how much|\bcost\b|\bprice\b|charges|\brate\b)/.test(s)) return "price";
  return null;
}

const OFFER = /(discount|coupon|promo|cashback|% off|\bdeals?\b|save money|bundle|membership|(special|best|exclusive|limited)\s+offers?|\boffers?\s+(on|for|available))/i;
const PRICE = /(₹|\brs\.?\s?\d|\binr\s?\d|\b\d+\s?(rs|rupees)\b|\brupee)/i;
const LEAK = /(https?:\/\/|www\.|\b[\w-]+\.(com|in|co|org)\b|[\w.+-]+@[\w-]+\.\w+|(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|\b\d{3,4}[\s-]\d{6,8}\b)/i;
const PRESSURE = /(book now|limited slots|hurry|last chance|act fast)/i;

export function validateOutput(json: any): string[] {
  const issues: string[] = [];
  const blob = JSON.stringify(json);
  if (OFFER.test(blob)) issues.push("offer_wording");
  if (PRICE.test(blob)) issues.push("price");
  if (PRESSURE.test(blob)) issues.push("pressure");
  if (LEAK.test(String(json.reply ?? ""))) issues.push("link_or_contact");
    return issues;
}

export const findEntry = (id: string) => (taxonomy as any[]).find((t) => t.id === id);

export const findService = (id: string) => (uc.services as any[]).find((x) => x.id === id);
export const policies = (uc as any).policies;
