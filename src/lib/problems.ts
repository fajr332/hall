import "server-only";
import { cache } from "react";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const PAGE_SIZE = 12;

export type ProblemSort = "latest" | "agree";

export type PublicProblem = {
  id: number;
  title: string;
  category: string;
  description: string;
  status: "published" | "solved";
  agreeCount: number;
  benefitCount: number;
  createdAt: string;
};

export type ProblemSearch = {
  q: string;
  category: string | null;
  sort: ProblemSort;
  page: number;
};

export type ProblemPage = {
  problems: PublicProblem[];
  total: number;
};

export type ProblemLookup =
  | { kind: "ok"; problem: PublicProblem }
  | { kind: "missing" }
  | { kind: "error" };

type ProblemRow = {
  id: number;
  title: string;
  category: string;
  description: string;
  status: string;
  agree_count: number;
  benefit_count: number;
  created_at: string;
};

// أعمدة عامة فقط، وسائل التواصل في جدول منفصل ولا تُقرأ هنا أبدًا
const publicColumns =
  "id, title, category, description, status, agree_count, benefit_count, created_at";

function toPublic(row: ProblemRow): PublicProblem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    status: row.status === "solved" ? "solved" : "published",
    agreeCount: row.agree_count,
    benefitCount: row.benefit_count,
    createdAt: row.created_at,
  };
}

// نشيل الرموز اللي لها معنى خاص في البحث عشان ما تخرب الاستعلام
function cleanSearchText(value: string) {
  return value
    .replace(/[%_,()"\\*:]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

/** آخر المشاكل المنشورة. يرجع null إذا تعذر الاتصال بالقاعدة. */
export async function getLatestProblems(
  limit: number,
): Promise<PublicProblem[] | null> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("problems")
      .select(publicColumns)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("getLatestProblems failed:", error.message);
      return null;
    }

    return (data as ProblemRow[]).map(toPublic);
  } catch (error) {
    console.error(
      "getLatestProblems failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return null;
  }
}

/** بحث وفلترة وترتيب مع ترقيم صفحات. يرجع null إذا تعذر الاتصال. */
export async function searchProblems(
  search: ProblemSearch,
): Promise<ProblemPage | null> {
  try {
    const from = (search.page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = getSupabaseAdmin()
      .from("problems")
      .select(publicColumns, { count: "exact" })
      .eq("status", "published");

    if (search.category) {
      query = query.eq("category", search.category);
    }

    const text = cleanSearchText(search.q);
    if (text) {
      query = query.or(
        `title.ilike."%${text}%",description.ilike."%${text}%"`,
      );
    }

    if (search.sort === "agree") {
      query = query
        .order("agree_count", { ascending: false })
        .order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const { data, error, count } = await query
      .order("id", { ascending: false })
      .range(from, to);

    if (error) {
      // صفحة أبعد من آخر صفحة: نعتبرها فاضية
      if (error.code === "PGRST103") {
        return { problems: [], total: 0 };
      }
      console.error("searchProblems failed:", error.message);
      return null;
    }

    return {
      problems: (data as ProblemRow[]).map(toPublic),
      total: count ?? 0,
    };
  } catch (error) {
    console.error(
      "searchProblems failed:",
      error instanceof Error ? error.message : "unknown",
    );
    return null;
  }
}

/** مشكلة واحدة (منشورة أو محلولة). المخفية تعتبر غير موجودة. */
export const getProblemById = cache(
  async (id: number): Promise<ProblemLookup> => {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("problems")
        .select(publicColumns)
        .eq("id", id)
        .in("status", ["published", "solved"])
        .maybeSingle();

      if (error) {
        console.error("getProblemById failed:", error.message);
        return { kind: "error" };
      }
      if (!data) return { kind: "missing" };

      return { kind: "ok", problem: toPublic(data as ProblemRow) };
    } catch (error) {
      console.error(
        "getProblemById failed:",
        error instanceof Error ? error.message : "unknown",
      );
      return { kind: "error" };
    }
  },
);