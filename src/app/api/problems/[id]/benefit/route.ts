import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { fail, guardRequest, parseProblemId } from "@/lib/security/request";
import { benefitSchema } from "@/lib/validation/interaction";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await guardRequest(request, { checkFillTime: false });
  if (!guard.ok) return guard.response;

  const id = parseProblemId((await context.params).id);
  if (id === null) return fail("المشكلة غير موجودة.", 404);

  const parsed = benefitSchema.safeParse(guard.fields);
  if (!parsed.success) {
    return fail(
      parsed.error.issues[0]?.message ?? "الملاحظة غير صالحة.",
      400,
    );
  }

  try {
    const allowed = await checkRateLimit("benefit");
    if (!allowed) {
      return fail("وصلت الحد المسموح، جرّب بعد شوي.", 429);
    }

    const { data, error } = await getSupabaseAdmin().rpc("record_benefit", {
      p_problem_id: id,
      p_note: parsed.data.note,
    });

    if (error) {
      console.error("record_benefit failed:", error.message);
      return fail("تعذر تسجيل استفادتك الحين، حاول بعد شوي.", 500);
    }
    if (typeof data !== "number") {
      return fail("المشكلة غير موجودة.", 404);
    }

    revalidatePath(`/problems/${id}`);
    return NextResponse.json({ ok: true, count: data });
  } catch (error) {
    console.error(
      "benefit route failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return fail("صار خطأ غير متوقع، حاول بعد شوي.", 500);
  }
}