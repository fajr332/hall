import Link from "next/link";
import { Icon } from "@/components/layout/Icon";

export function Invitation() {
  return (
    <section className="page-shell invitation">
      <span className="invitation-note">يمكن فكرتهم تبدأ من مشكلتك</span>
      <h2>عندك مشكلة ما لقيت لها حل؟</h2>
      <Link className="retro-button retro-sun" href="/submit">
        شاركها<Icon name="arrow" />
      </Link>
    </section>
  );
}