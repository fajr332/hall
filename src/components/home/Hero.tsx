import { Icon } from "@/components/layout/Icon";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="main-title">
      <div className="intelligence-watermarks" aria-hidden="true">
        <svg className="watermark-connections" viewBox="0 0 80 80">
          <path d="m18 20 24 18 21-21M42 38 18 62m24-24 23 23M18 20v42m45-45 2 44" />
          <circle cx="18" cy="20" r="6" />
          <circle cx="42" cy="38" r="8" />
          <circle cx="63" cy="17" r="5" />
          <circle cx="18" cy="62" r="5" />
          <circle cx="65" cy="61" r="6" />
        </svg>
        <svg className="watermark-idea" viewBox="0 0 80 80">
          <path d="M29 53c0-9-10-13-10-25a21 21 0 0 1 42 0c0 12-10 16-10 25ZM30 59h20m-17 6h14m-11 5h8M40 52V33m-8-7 8 8 8-8M40 2v-5M9 20l-6-3m68 3 6-3M13 48l-5 4m59-4 5 4" />
        </svg>
      </div>

      <div className="page-shell hero-inner">
        <div className="hero-content">
          <div className="hero-brand" aria-hidden="true">حــــــلّ</div>
          <h1 id="main-title">
            حلّ تُلهمك تبتكر حلولًا <span className="hero-highlight">تصنع فرق حقيقي</span>
          </h1>
          <div className="hero-actions">
            <a className="retro-button retro-primary" href="#latest">
              استكشف المشاكل<Icon name="arrow" />
            </a>
            <button type="button" className="retro-button retro-paper deferred" disabled title="قريبًا">
              شارك مشكلتك<Icon name="plus" />
            </button>
          </div>
          <p className="hero-footnote">لكل عقل مبدع، ولكل مشكلة تستاهل حلّ</p>
        </div>
      </div>
    </section>
  );
}