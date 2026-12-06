import { Icon } from "@/components/layout/Icon";

export function Invitation() {
  return (
    <section className="page-shell invitation">
      <span className="invitation-note">يمكن فكرتهم تبدأ من مشكلتك</span>
      <h2>عندك مشكلة ما لقيت لها حل؟</h2>
      <button type="button" className="retro-button retro-sun deferred" disabled title="قريبًا">
        شاركها<Icon name="arrow" />
      </button>
    </section>
  );
}