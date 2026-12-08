import { getSupabaseAdmin } from "@/lib/supabase/server";

// ما نحفظ نتيجة هذا المسار أبدًا، لأن الهدف أن القاعدة تُستدعى فعلًا
export const dynamic = "force-dynamic";

// مهمة يومية من Vercel تلمس قاعدة البيانات عشان ما تتوقف بسبب الخمول
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;

  // لو كلمة السر غير مضبوطة نرفض الكل بدل ما نفتح المسار للعموم
  if (!secret) {
    return Response.json({ ok: false }, { status: 500 });
  }

  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  try {
    const { error } = await getSupabaseAdmin()
      .from("problems")
      .select("id")
      .limit(1);

    if (error) {
      console.error("keepalive failed:", error.message);
      return Response.json({ ok: false }, { status: 500 });
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error(
      "keepalive failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return Response.json({ ok: false }, { status: 500 });
  }
}