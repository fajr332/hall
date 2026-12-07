import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { fail, guardRequest, parseProblemId } from "@/lib/security/request";
import { reportSchema } from "@/lib/validation/interaction";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await guardRequest(request, { checkFillTime: false });
  if (!guard.ok) return guard.response;

  const id = parseProblemId((await context.params).id);
  if (id === null) return fail("المشكلة غير موجودة.", 404);

  const parsed = reportSchema.safeParse(guard.fields);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "اختر سبب البلاغ.", 400);
  }

  try {
    const allowed = await checkRateLimit("report");
    if (!allowed) {
      return fail("وصلت الحد المسموح من البلاغات، جرّب بعد شوي.", 429);
    }

    const { error } = await getSupabaseAdmin()
      .from("reports")
      .insert({ problem_id: id, reason: parsed.data.reason });

    if (error) {
      // 23503: المشكلة غير موجودة
      if (error.code === "23503") {
        return fail("المشكلة غير موجودة.", 404);
      }
      console.error("report insert failed:", error.message);
      return fail("تعذر إرسال البلاغ الحين، حاول بعد شوي.", 500);
    }

    // قد تتخفى المشكلة بعد 3 بلاغات، فنحدّث الصفحات
    revalidatePath("/");
    revalidatePath(`/problems/${id}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      "report route failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return fail("صار خطأ غير متوقع، حاول بعد شوي.", 500);
  }
}