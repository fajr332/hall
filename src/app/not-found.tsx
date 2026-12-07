import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MessageCard } from "@/components/problems/MessageCard";

export const metadata: Metadata = { title: "الصفحة غير موجودة" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="page-shell browse-page">
        <div className="problem-grid">
          <MessageCard
            windowTitle="٤٠٤"
            title="ما لقينا هذي الصفحة"
            text="يمكن الرابط تغيّر، أو المشكلة انحذفت."
            action={{ href: "/", label: "ارجع للرئيسية" }}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}