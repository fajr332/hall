import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Icon } from "@/components/layout/Icon";

export const metadata: Metadata = {
  title: "عن حلّ",
  description: "قصة فجر، صاحبة منصة حلّ، وليش سوّت المنصة.",
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="page-shell form-page">
        <h1 className="form-title">عن حلّ</h1>
        <div className="form-window">
          <div className="window-bar">
            <span>رسالة من فجر</span>
            <span className="window-controls" aria-hidden="true"><i /><i /><i /></span>
          </div>
          <div className="story">
            <p className="story-hello">هلا والله 🤍 أنا فجر.</p>
            <p>أحب أبتكر حلول لمشاكل ما لها حل، وكنت كل مرة أتعب وأنا أدور على مشكلة حقيقية، يعاني منها شخص حقيقي ويحتاج لها حلّ! مرة أسأل صديق أو قريب، ومرة أسوي استبيان، وغالبًا ما ألقى شي يشبه اهتمامي.</p>
            <p>تمنيت لو فيه مكان يوصلني بناس يعيشون مشاكل في نفس مجالي واهتمامي بطريقة سهلة وواضحة، فسويت منصة حلّ.</p>
            <p>مكان صغير وبسيط، يلهم كل عقل مبدع يبتكر حلول فعّالة، سواء كان يبي يسوي خير، أو يجهز مشروع تخرجه، أو يبدأ مشروعه التجاري، أو لأي سبب ثاني 🤍</p>

            <div className="story-contact">
              <p>حلّ لا تزال في بدايتها، ويهمني أسمع رأيك واقتراحك.</p>
              <div className="story-links">
                <a className="retro-button retro-paper" href="mailto:fjoorymog@gmail.com">fjoorymog@gmail.com</a>
                <a className="retro-button retro-paper" href="https://linkedin.com/in/fajr-almugri" target="_blank" rel="noopener noreferrer">لينكد إن</a>
              </div>
            </div>

            <div className="story-actions">
              <Link className="retro-button retro-primary" href="/#latest">
                استكشف المشاكل<Icon name="arrow" />
              </Link>
              <Link className="retro-button retro-sun" href="/submit">
                شارك مشكلتك<Icon name="plus" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}