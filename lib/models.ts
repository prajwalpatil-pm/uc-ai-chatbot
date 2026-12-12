import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";

// Safe defaults so a missing MAIN_MODEL / FALLBACK_MODEL setting on the host cannot break the chat.
export const main = () => google(process.env.MAIN_MODEL || "gemini-3.5-flash-lite");
export const fallback = () => groq(process.env.FALLBACK_MODEL || "openai/gpt-oss-120b");
