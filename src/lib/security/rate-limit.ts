import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export type RateLimitAction =
  | "problem"
  | "solution"
  | "suggestion"
  | "report"
  | "agree"
  | "benefit";

const limits: Record<
  RateLimitAction,
  { limit: number; windowSeconds: number }
> = {
  problem: { limit: 3, windowSeconds: 3600 },
  solution: { limit: 3, windowSeconds: 3600 },
  suggestion: { limit: 3, windowSeconds: 3600 },
  report: { limit: 10, windowSeconds: 3600 },
  agree: { limit: 30, windowSeconds: 3600 },
  benefit: { limit: 10, windowSeconds: 3600 },
};

async function getClientKey(): Promise<string> {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt) {
    throw new Error("RATE_LIMIT_SALT غير موجود في ملف البيئة.");
  }

  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown";

  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/** يرجع true إذا مسموح، false إذا تجاوز الحد. */
export async function checkRateLimit(
  action: RateLimitAction,
): Promise<boolean> {
  const key = await getClientKey();
  const { limit, windowSeconds } = limits[action];

  const { data, error } = await getSupabaseAdmin().rpc("check_rate_limit", {
    p_key: key,
    p_action: action,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    throw new Error("تعذر فحص حد الاستخدام.");
  }

  return data === true;
}