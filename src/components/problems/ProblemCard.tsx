import Link from "next/link";
import { Icon } from "@/components/layout/Icon";
import { BookmarkButton } from "@/components/problems/BookmarkButton";
import { formatCount, formatDate, formatProblemNumber } from "@/lib/format";
import type { PublicProblem } from "@/lib/problems";

export function ProblemCard({ problem }: { problem: PublicProblem }) {
  const number = formatProblemNumber(problem.id);

  return (
    <article className="problem-card">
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
        <h3>
          <Link href={`/problems/${problem.id}`}>{problem.title}</Link>
        </h3>
        <p className="problem-description">{problem.description}</p>
      </div>
      <div className="problem-footer">
        <span className="problem-count">
          <Icon name="heart" />{formatCount(problem.agreeCount)} تواجههم
        </span>
        <time className="problem-date" dateTime={problem.createdAt}>
          {formatDate(problem.createdAt)}
        </time>
        <BookmarkButton problemId={problem.id} label={number} />
      </div>
    </article>
  );
}