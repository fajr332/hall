import type { Metadata } from "next";
import { ProblemForm } from "@/components/forms/ProblemForm";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "شارك مشكلتك",
  description: "عندك مشكلة ما لقيت لها حل؟ شاركها، يمكن مبتكر يبدأ منها فكرته.",
};

export default function SubmitPage() {
  return (
    <>
      <Header />
      <main className="page-shell form-page">
        <h1 className="form-title">شارك مشكلتك</h1>
        <div className="form-window">
          <div className="window-bar">
            <span>مشكلة جديدة</span>
            <span className="window-controls" aria-hidden="true"><i /><i /><i /></span>
          </div>
          <ProblemForm />
        </div>
      </main>
      <Footer />
    </>
  );
}