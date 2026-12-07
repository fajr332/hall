import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { canOfferSolution } from "@/lib/problems";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { fail, guardRequest, parseProblemId } from "@/lib/security/request";
import { countryCodes, toEnglishDigits } from "@/lib/validation/problem";
import { solutionSchema, type SolutionInput } from "@/lib/validation/solution";

function buildContact(data: SolutionInput) {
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

  const parsed = solutionSchema.safeParse(guard.fields);
  if (!parsed.success) {
    return fail("في بيانات غير صحيحة، راجع الحقول وحاول مرة ثانية.", 400);
  }
  const data = parsed.data;

  const problemId = parseProblemId(toEnglishDigits(data.problemNumber));
  if (problemId === null) {
    return fail("اكتب رقم المشكلة بالأرقام فقط.", 400);
  }

  if (
    data.contactMethod === "phone" &&
    !countryCodes.some((country) => country.code === data.countryCode)
  ) {
    return fail("مفتاح الدولة غير صحيح.", 400);
  }

  try {
    const allowed = await checkRateLimit("solution");
    if (!allowed) {
      return fail("وصلت الحد المسموح من الحلول، جرّب بعد ساعة.", 429);
    }

    const target = await canOfferSolution(problemId);
    if (target === "missing") {
      return fail("ما لقينا مشكلة بهذا الرقم.", 404);
    }
    if (target === "no_contact") {
      return fail(
        "صاحب هذي المشكلة ما ترك وسيلة تواصل، فما نقدر نوصل الحلول له.",
        400,
      );
    }
    if (target === "error") {
      return fail("تعذر إرسال حلك الحين، حاول بعد شوي.", 500);
    }

    const contact = buildContact(data);
    const { error } = await getSupabaseAdmin()
      .from("solution_offers")
      .insert({
        problem_id: problemId,
        description: data.description,
        contact_method: contact.method,
        contact_value: contact.value,
      });

    if (error) {
      console.error("solution insert failed:", error.message);
      return fail("تعذر إرسال حلك الحين، حاول بعد شوي.", 500);
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error(
      "solution route failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return fail("صار خطأ غير متوقع، حاول بعد شوي.", 500);
  }
}