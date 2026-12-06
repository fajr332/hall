import { Icon, type IconName } from "@/components/layout/Icon";

const stats: { icon: IconName; value: string; label: string }[] = [
  { icon: "paper", value: "١٢٨", label: "عدد المشاكل" },
  { icon: "heart", value: "١٬٠٤٦", label: "مرات «تواجهني نفس المشكلة»" },
  { icon: "people", value: "٢٬٣١٥", label: "زوار آخر ٣٠ يوم" },
];

export function Stats() {
  return (
    <section className="stats-band" aria-label="حلّ بالأرقام">
      <div className="page-shell stats">
        {stats.map((stat) => (
          <div className="stat" key={stat.label}>
            <span className="stat-icon">
              <Icon name={stat.icon} />
            </span>
            <div>
              <div className="stat-value">
                {stat.value}
                <span className="example-label">مثال</span>
              </div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}