import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";

export const main = () => google(process.env.MAIN_MODEL!);
export const fallback = () => groq(process.env.FALLBACK_MODEL!);
