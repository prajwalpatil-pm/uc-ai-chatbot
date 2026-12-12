import { generateText } from "ai";
import { NextResponse } from "next/server";
import { main, fallback } from "../../../lib/models";

export const maxDuration = 30;

// Diagnostic only: reports which settings exist (true/false, never values) and pings each model.
export async function GET() {
  const env = {
    GOOGLE_GENERATIVE_AI_API_KEY: !!process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    GROQ_API_KEY: !!process.env.GROQ_API_KEY,
    MAIN_MODEL: process.env.MAIN_MODEL || null,
    FALLBACK_MODEL: process.env.FALLBACK_MODEL || null,
    KILL_SWITCH: process.env.KILL_SWITCH || null,
  };
  const ping = async (m: any) => {
    try { await generateText({ model: m(), prompt: "Reply with OK", maxOutputTokens: 5 }); return "ok"; }
    catch (e: any) { return String(e?.message ?? e).replace(/key=[^&\s]+/gi, "key=***").slice(0, 200); }
  };
  return NextResponse.json({ env, main: env.MAIN_MODEL ? await ping(main) : "MAIN_MODEL missing", fallback: env.FALLBACK_MODEL ? await ping(fallback) : "FALLBACK_MODEL missing" });
}
