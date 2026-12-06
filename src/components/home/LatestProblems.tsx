"use client";

import { useState } from "react";
import { Icon } from "@/components/layout/Icon";

// بيانات تجريبية، تستبدل بقاعدة البيانات لاحقًا
const problems = [
  { id: "٠٠١", category: "التعليم والدراسة", title: "كل مواعيد تسليم الجامعة تتلخبط علي", description: "كل دكتور يرسل موعد التسليم بمكان مختلف، وأضيع بين المجموعات والمنصات وأحيانًا يفوتني التسليم", count: "٤٢", date: "٥ ديسمبر ٢٠٢٦" },
  { id: "٠٠٢", category: "البيت والأسرة", title: "أنسى وش عندي بالثلاجة وأشتريه مرة ثانية", description: "أرجع من السوق بأشياء موجودة عندي أصلًا، وأكتشف أشياء ثانية انتهت صلاحيتها وما استخدمتها", count: "٣٨", date: "٤ ديسمبر ٢٠٢٦" },
  { id: "٠٠٣", category: "كبار السن وذوي الإعاقة", title: "أمي تتعب وهي تقرأ تعليمات أدويتها", description: "الكتابة على علب الأدوية صغيرة، وأمي تحتاج أحد يذكرها بالجرعة والوقت، خصوصًا لما تكون لحالها", count: "٥٦", date: "٣ ديسمبر ٢٠٢٦" },
];

export function LatestProblems() {
  const [saved, setSaved] = useState<string[]>([]);

  function toggleSaved(id: string) {
    setSaved((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <section className="page-shell latest" id="latest" aria-labelledby="latest-title">
      <div className="section-heading">
        <div>
          <h2 className="section-title" id="latest-title">أحدث المشاكل</h2>
          <p className="section-caption">يمكن فكرتك الجاية تبدأ من هنا</p>
        </div>
        <span className="text-link deferred" title="قريبًا">
          كل المشاكل<Icon name="arrow" />
        </span>
      </div>

      <div className="problem-grid">
        {problems.map((problem) => {
          const isSaved = saved.includes(problem.id);
          return (
            <article className="problem-card" key={problem.id}>
              <div className="window-bar">
                <span>مشكلة رقم {problem.id} · مثال</span>
                <span className="window-controls" aria-hidden="true"><i /><i /><i /></span>
              </div>
              <div className="problem-body">
                <div className="category">{problem.category}</div>
                <h3>{problem.title}</h3>
                <p className="problem-description">{problem.description}</p>
              </div>
              <div className="problem-footer">
                <span className="problem-count">
                  <Icon name="heart" />{problem.count} تواجههم
                </span>
                <time className="problem-date">{problem.date}</time>
                <button
                  type="button"
                  className="retro-nav bookmark-button"
                  aria-label={isSaved ? `إلغاء حفظ المشكلة ${problem.id}` : `حفظ المشكلة ${problem.id}`}
                  aria-pressed={isSaved}
                  onClick={() => toggleSaved(problem.id)}
                >
                  <Icon name="bookmark" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}