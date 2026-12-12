import { z } from "zod";
import taxonomy from "./taxonomy.json";
import uc from "./ucServices.json";

const ids = (taxonomy as { id: string }[]).map((t) => t.id);
const svcIds = (uc.services as { id: string }[]).map((x) => x.id);

export const Answer = z.object({
  intent: z.enum(["home_problem", "next_needs_request", "price_question", "offer_request", "complaint_about_past_job", "service_question", "out_of_scope"]),
  safety_level: z.enum(["none", "caution", "emergency"]),
  job_type: z.enum(["unknown", ...ids] as [string, ...string[]]),
  confidence: z.number().min(0).max(1),
  urgency: z.enum(["can_wait", "this_week", "same_day", "emergency"]),
  owner: z.enum(["landlord", "society_rwa", "tenant_self", "professional", "unclear"]),
  owner_basis: z.string().max(200),
  clarifying_question: z.string().nullable(),
  reasonable_expectations: z.array(z.string()).max(4),
  prep_checklist: z.array(z.string()).max(5),
  handoff_show: z.boolean(),
  matched_service_ids: z.array(z.enum(svcIds as [string, ...string[]])).max(3),
  next_needs: z.array(z.object({ item: z.string(), why: z.string() })).max(3),
  abstain_reason: z.enum(["low_confidence", "out_of_scope", "missing_info", "policy"]).nullable(),
});
export type AnswerT = z.infer<typeof Answer>;

export const Reply = z.object({
  intent: z.enum(["recommend", "steps", "ask", "chat", "decline", "complaint"]),
  reply: z.string(),
  service_ids: z.array(z.enum(svcIds as [string, ...string[]])).max(3),
  options: z.array(z.string()).max(4),
});
