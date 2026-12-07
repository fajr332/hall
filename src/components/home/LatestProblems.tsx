import Link from "next/link";
import { Icon } from "@/components/layout/Icon";
import { MessageCard } from "@/components/problems/MessageCard";
import { ProblemCard } from "@/components/problems/ProblemCard";
import { getLatestProblems } from "@/lib/problems";

export async function LatestProblems() {
  const problems = await getLatestProblems(3);

  return (
    <section className="page-shell latest" id="latest" aria-labelledby="latest-title">
      <div className="section-heading">
        <div>
          <h2 className="section-title" id="latest-title">أحدث المشاكل</h2>
          <p className="section-caption">يمكن فكرتك الجاية تبدأ من هنا</p>
        </div>
        <Link className="text-link" href="/problems">
          كل المشاكل<Icon name="arrow" />
        </Link>
      </div>

      <div className="problem-grid">
        {problems === null && (
          <MessageCard
            windowTitle="تنبيه"
            title="تعذر تحميل المشاكل الحين"
            text="جرّب تحدّث الصفحة بعد شوي."
          />
        )}
        {problems !== null && problems.length === 0 && (
          <MessageCard
            windowTitle="لسا ما فيه مشاكل"
            title="كن أول من يشارك مشكلة 🤍"
            text="شاركنا مشكلة تواجهها، يمكن تصير بداية فكرة مبدع."
            action={{ href: "/submit", label: "شارك مشكلتك", icon: "plus" }}
          />
        )}
        {problems?.map((problem) => (
          <ProblemCard key={problem.id} problem={problem} />
        ))}
      </div>
    </section>
  );
}