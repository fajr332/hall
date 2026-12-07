import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { fail, guardRequest } from "@/lib/security/request";
import {
  countryCodes,
  problemSchema,
  toEnglishDigits,
  type ProblemInput,
} from "@/lib/validation/problem";

function buildContact(data: ProblemInput) {
  if (data.contactMethod === "none") return null;

  const value = toEnglishDigits(data.contactValue).trim();

  if (data.contactMethod === "phone") {
    return {
      method: "phone",
      value: `${data.countryCode}${value.replace(/^0+/, "")}`,
    };
  }
  if (data.contactMethod === "email") {
    return { method: "email", value: value.toLowerCase() };
  }
  return { method: "x", value: value.startsWith("@") ? value : `@${value}` };
}

export async function POST(request: Request) {
  const guard = await guardRequest(request);
  if (!guard.ok) return guard.response;

  const parsed = problemSchema.safeParse(guard.fields);
  if (!parsed.success) {
    return fail("في بيانات غير صحيحة، راجع الحقول وحاول مرة ثانية.", 400);
  }
  const data = parsed.data;

  if (
    data.contactMethod === "phone" &&
    !countryCodes.some((country) => country.code === data.countryCode)
  ) {
    return fail("مفتاح الدولة غير صحيح.", 400);
  }

  try {
    const allowed = await checkRateLimit("problem");
    if (!allowed) {
      return fail("وصلت الحد المسموح من المشاكل، جرّب بعد ساعة.", 429);
    }

    const supabase = getSupabaseAdmin();

    const { data: problem, error } = await supabase
      .from("problems")
      .insert({
        title: data.title,
        category: data.category,
        description: data.description,
      })
      .select("id")
      .single();

    if (error || !problem) {
      console.error("problem insert failed:", error?.message);
      return fail("تعذر نشر المشكلة الحين، حاول بعد شوي.", 500);
    }

    const contact = buildContact(data);
    if (contact) {
      const { error: contactError } = await supabase
        .from("problem_contacts")
        .insert({
          problem_id: problem.id,
          method: contact.method,
          value: contact.value,
        });

      if (contactError) {
        console.error("contact insert failed:", contactError.message);
        await supabase.from("problems").delete().eq("id", problem.id);
        return fail("تعذر نشر المشكلة الحين، حاول بعد شوي.", 500);
      }
    }

    // تحديث الرئيسية فورًا بدل انتظار الدقيقة
    revalidatePath("/");

    return NextResponse.json({ ok: true, id: problem.id }, { status: 201 });
  } catch (error) {
    console.error(
      "problem route failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return fail("صار خطأ غير متوقع، حاول بعد شوي.", 500);
  }
}