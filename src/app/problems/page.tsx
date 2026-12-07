import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Icon } from "@/components/layout/Icon";
import { MessageCard } from "@/components/problems/MessageCard";
import { ProblemCard } from "@/components/problems/ProblemCard";
import { formatCount } from "@/lib/format";
import { PAGE_SIZE, searchProblems, type ProblemSort } from "@/lib/problems";
import { categories } from "@/lib/validation/problem";

export const metadata: Metadata = { title: "استكشف المشاكل" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildHref(params: {
  q: string;
  category: string | null;
  sort: ProblemSort;
  page: number;
}) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  if (params.sort !== "latest") search.set("sort", params.sort);
  if (params.page > 1) search.set("page", String(params.page));
  const text = search.toString();
  return text ? `/problems?${text}` : "/problems";
}

export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  const q = (first(params.q) ?? "").trim().slice(0, 60);
  const rawCategory = first(params.category);
  const category = categories.find((item) => item === rawCategory) ?? null;
  const sort: ProblemSort = first(params.sort) === "agree" ? "agree" : "latest";
  const page = Math.min(
    1000,
    Math.max(1, Number.parseInt(first(params.page) ?? "1", 10) || 1),
  );

  const result = await searchProblems({ q, category, sort, page });
  const hasFilters = q !== "" || category !== null;
  const isEmpty = result !== null && result.problems.length === 0;
  const totalPages = result ? Math.max(1, Math.ceil(result.total / PAGE_SIZE)) : 1;

  return (
    <>
      <Header />
      <main className="page-shell browse-page">
        <div className="section-heading">
          <div>
            <h1 className="section-title">استكشف المشاكل</h1>
            <p className="section-caption">يمكن فكرتك الجاية تبدأ من هنا</p>
          </div>
        </div>

        <form className="filters" method="get" action="/problems" role="search">
          <div className="field grow">
            <label htmlFor="q">ابحث</label>
            <input
              id="q"
              name="q"
              type="search"
              className="input"
              defaultValue={q}
              placeholder="ابحث في العنوان أو الشرح"
              maxLength={60}
            />
          </div>
          <div className="field">
            <label htmlFor="category">المجال</label>
            <select id="category" name="category" className="input" defaultValue={category ?? ""}>
              <option value="">كل المجالات</option>
              {categories.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sort">الترتيب</label>
            <select id="sort" name="sort" className="input" defaultValue={sort}>
              <option value="latest">الأحدث</option>
              <option value="agree">الأكثر تواجهني</option>
            </select>
          </div>
          <button type="submit" className="retro-button retro-primary">
            <Icon name="search" />بحث
          </button>
        </form>

        {result !== null && result.total > 0 && (
          <p className="results-note">{formatCount(result.total)} مشكلة</p>
        )}

        <div className="problem-grid">
          {result === null && (
            <MessageCard
              windowTitle="تنبيه"
              title="تعذر تحميل المشاكل الحين"
              text="جرّب تحدّث الصفحة بعد شوي."
            />
          )}

          {isEmpty && page > 1 && (
            <MessageCard
              windowTitle="صفحة فاضية"
              title="ما فيه مشاكل في هذي الصفحة"
              text="يمكن تجاوزت آخر صفحة."
              action={{ href: buildHref({ q, category, sort, page: 1 }), label: "ارجع للصفحة الأولى" }}
            />
          )}

          {isEmpty && page === 1 && hasFilters && (
            <MessageCard
              windowTitle="بدون نتائج"
              title="ما لقينا مشاكل تطابق بحثك"
              text="جرّب كلمة ثانية أو مجال ثاني."
              action={{ href: "/problems", label: "امسح البحث" }}
            />
          )}

          {isEmpty && page === 1 && !hasFilters && (
            <MessageCard
              windowTitle="لسا ما فيه مشاكل"
              title="كن أول من يشارك مشكلة 🤍"
              text="شاركنا مشكلة تواجهها، يمكن تصير بداية فكرة مبدع."
              action={{ href: "/submit", label: "شارك مشكلتك", icon: "plus" }}
            />
          )}

          {result?.problems.map((problem) => (
            <ProblemCard key={problem.id} problem={problem} />
          ))}
        </div>

        {result !== null && !isEmpty && totalPages > 1 && (
          <nav className="pager" aria-label="التنقل بين الصفحات">
            {page > 1 ? (
              <Link className="retro-button retro-paper" href={buildHref({ q, category, sort, page: page - 1 })}>
                السابقة
              </Link>
            ) : (
              <span className="retro-button retro-paper pager-disabled" aria-disabled="true">السابقة</span>
            )}
            <span className="pager-info">
              صفحة {formatCount(page)} من {formatCount(totalPages)}
            </span>
            {page < totalPages ? (
              <Link className="retro-button retro-paper" href={buildHref({ q, category, sort, page: page + 1 })}>
                التالية
              </Link>
            ) : (
              <span className="retro-button retro-paper pager-disabled" aria-disabled="true">التالية</span>
            )}
          </nav>
        )}
      </main>
      <Footer />
    </>
  );
}