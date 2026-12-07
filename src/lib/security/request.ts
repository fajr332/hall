import "server-only";
import { NextResponse } from "next/server";

const MAX_BODY_CHARS = 10_000;
const MIN_FILL_MS = 3000;

export function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

/** يحول رقم المشكلة من الرابط، أو يرجع null إذا غير صالح. */
export function parseProblemId(value: string) {
  return /^\d{1,10}$/.test(value) ? Number.parseInt(value, 10) : null;
}

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type GuardResult =
  | { ok: true; fields: Record<string, unknown> }
  | { ok: false; response: NextResponse };

type GuardOptions = {
  /** النماذج الطويلة تفحص وقت التعبئة، وأزرار التفاعل لا. */
  checkFillTime?: boolean;
};

/** يفحص المصدر والحجم وصيغة JSON والفخ المخفي ووقت التعبئة. */
export async function guardRequest(
  request: Request,
  options: GuardOptions = {},
): Promise<GuardResult> {
  const { checkFillTime = true } = options;

  if (!isSameOrigin(request)) {
    return { ok: false, response: fail("الطلب غير مسموح.", 403) };
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) {
    return { ok: false, response: fail("الطلب كبير جدًا.", 413) };
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { ok: false, response: fail("الطلب غير صالح.", 400) };
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, response: fail("الطلب غير صالح.", 400) };
  }

  const { trap, elapsedMs, ...fields } = body as Record<string, unknown>;

  // الحقل المخفي: البوت يعبيه، فنتظاهر بالنجاح ونتجاهل الطلب
  if (typeof trap === "string" && trap.trim() !== "") {
    return { ok: false, response: NextResponse.json({ ok: true }) };
  }

  // أسرع من ٣ ثواني من فتح الصفحة = غالبًا بوت
  if (checkFillTime && (typeof elapsedMs !== "number" || elapsedMs < MIN_FILL_MS)) {
    return {
      ok: false,
      response: fail("استعجلت شوي، انتظر لحظة وحاول مرة ثانية.", 400),
    };
  }

  return { ok: true, fields };
}