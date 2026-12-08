import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { BookmarkButton } from "@/components/problems/BookmarkButton";
import { CopyLinkButton } from "@/components/problems/CopyLinkButton";
import { MessageCard } from "@/components/problems/MessageCard";
import { ProblemActions } from "@/components/problems/ProblemActions";
import { formatDate, formatProblemNumber } from "@/lib/format";
import { getProblemById, type PublicProblem } from "@/lib/problems";

// الصفحة تتجدد كل دقيقة، وأزرار التفاعل تحدّثها فورًا
export const revalidate = 60;

type Params = Promise<{ id: string }>;

function parseId(value: string) {
  return /^\d{1,10}$/.test(value) ? Number.parseInt(value, 10) : null;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const id = parseId((await params).id);
  if (id === null) return { title: "الصفحة غير موجودة" };

  const result = await getProblemById(id);
  if (result.kind !== "ok") return { title: "مشكلة" };

  return {
    title: result.problem.title,
    description: result.problem.description.slice(0, 150),
  };
}

export default async function ProblemPage({ params }: { params: Params }) {
  const id = parseId((await params).id);
  if (id === null) notFound();

  const result = await getProblemById(id);
  if (result.kind === "missing") notFound();

  return (
    <>
      <Header />
      <main className="detail-page">
        <div className="back-link">
          <Link className="text-link" href="/problems">
            العودة إلى كل المشاكل
          </Link>
        </div>

        {result.kind === "error" ? (
          <MessageCard
            windowTitle="تنبيه"
            title="تعذر تحميل المشكلة الحين"
            text="جرّب تحدّث الصفحة بعد شوي."
          />
        ) : (
          <>
            <ProblemDetail problem={result.problem} />
            <ProblemActions
              problemId={result.problem.id}
              initialAgree={result.problem.agreeCount}
              initialBenefit={result.problem.benefitCount}
              hasContact={result.hasContact}
            />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

function ProblemDetail({ problem }: { problem: PublicProblem }) {
  const number = formatProblemNumber(problem.id);

  return (
    <article className="problem-card detail-card">
      <div className="window-bar">
        <span>مشكلة رقم {number}</span>
        <span className="window-controls" aria-hidden="true"><i /><i /><i /></span>
      </div>
      <div className="problem-body">
        <div className="category">
          {problem.category}
          {problem.isSample && (
            <span className="sample-badge">نموذج تجريبي</span>
          )}
        </div>
        {problem.status === "solved" && (
          <div className="category">تم ابتكار حل لها 🤍</div>
        )}
        <h1 className="detail-title">{problem.title}</h1>
        <p className="detail-description">{problem.description}</p>
      </div>
      <div className="problem-footer">
        <time className="problem-date" dateTime={problem.createdAt}>
          {formatDate(problem.createdAt)}
        </time>
        <BookmarkButton problemId={problem.id} label={number} />
        <CopyLinkButton />
      </div>
    </article>
  );
}