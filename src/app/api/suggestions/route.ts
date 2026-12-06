import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { fail, guardRequest } from "@/lib/security/request";
import { suggestionSchema } from "@/lib/validation/suggestion";

export async function POST(request: Request) {
  const guard = await guardRequest(request);
  if (!guard.ok) return guard.response;

  const parsed = suggestionSchema.safeParse(guard.fields);
  if (!parsed.success) {
    return fail("في بيانات غير صحيحة، راجع الحقول وحاول مرة ثانية.", 400);
  }
  const data = parsed.data;

  const email = data.email ? data.email.toLowerCase() : null;
  if (email && email.length > 120) {
    return fail("الإيميل طويل جدًا.", 400);
  }

  try {
    const allowed = await checkRateLimit("suggestion");
    if (!allowed) {
      return fail("وصلت الحد المسموح من الاقتراحات، جرّب بعد ساعة.", 429);
    }

    const { error } = await getSupabaseAdmin()
      .from("suggestions")
      .insert({ area: data.area, message: data.message, email });

    if (error) {
      console.error("suggestion insert failed:", error.message);
      return fail("تعذر إرسال الاقتراح الحين، حاول بعد شوي.", 500);
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error(
      "suggestion route failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return fail("صار خطأ غير متوقع، حاول بعد شوي.", 500);
  }
}