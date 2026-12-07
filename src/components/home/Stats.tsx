import { Icon, type IconName } from "@/components/layout/Icon";
import { getSupabaseAdmin } from "@/lib/supabase/server";

type StatItem = { icon: IconName; value: string; label: string };

// أرقام عربية هندية (٠١٢٣) مع فاصل الآلاف
const numberFormat = new Intl.NumberFormat("ar-u-nu-arab");

async function loadStats(): Promise<StatItem[] | null> {
  try {
    const supabase = getSupabaseAdmin();

    // كل المشاكل الظاهرة للناس (المخفية لا تُحسب)
    const { data, error } = await supabase
      .from("problems")
      .select("agree_count, benefit_count")
      .neq("status", "hidden");

    if (error || !data) return null;

    const agree = data.reduce((sum, row) => sum + row.agree_count, 0);
    const benefit = data.reduce((sum, row) => sum + row.benefit_count, 0);

    return [
      { icon: "paper", value: numberFormat.format(data.length), label: "عدد المشاكل" },
      { icon: "heart", value: numberFormat.format(agree), label: "مرات «تواجهني نفس المشكلة»" },
      { icon: "people", value: numberFormat.format(benefit), label: "مرات «استفدت منها»" },
    ];
  } catch {
    return null;
  }
}

export async function Stats() {
  const stats = await loadStats();

  // لو تعذر جلب الأرقام نخفي الشريط بدل ما نعرض أرقامًا خاطئة
  if (!stats) return null;

  return (
    <section className="stats-band" aria-label="حلّ بالأرقام">
      <div className="page-shell stats">
        {stats.map((stat) => (
          <div className="stat" key={stat.label}>
            <span className="stat-icon">
              <Icon name={stat.icon} />
            </span>
            <div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}