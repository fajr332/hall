import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { fail, guardRequest, parseProblemId } from "@/lib/security/request";
import { agreeSchema } from "@/lib/validation/interaction";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await guardRequest(request, { checkFillTime: false });
  if (!guard.ok) return guard.response;

  const id = parseProblemId((await context.params).id);
  if (id === null) return fail("المشكلة غير موجودة.", 404);

  const parsed = agreeSchema.safeParse(guard.fields);
  if (!parsed.success) return fail("الطلب غير صالح.", 400);

  try {
    const allowed = await checkRateLimit("agree");
    if (!allowed) {
      return fail("وصلت الحد المسموح، جرّب بعد شوي.", 429);
    }

    const { data, error } = await getSupabaseAdmin().rpc("adjust_agree", {
      p_problem_id: id,
      p_delta: parsed.data.action === "add" ? 1 : -1,
    });

    if (error) {
      console.error("adjust_agree failed:", error.message);
      return fail("تعذر تسجيل تفاعلك الحين، حاول بعد شوي.", 500);
    }
    if (typeof data !== "number") {
      return fail("المشكلة غير موجودة.", 404);
    }

    revalidatePath(`/problems/${id}`);
    return NextResponse.json({ ok: true, count: data });
  } catch (error) {
    console.error(
      "agree route failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return fail("صار خطأ غير متوقع، حاول بعد شوي.", 500);
  }
}