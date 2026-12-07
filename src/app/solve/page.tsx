import type { Metadata } from "next";
import { SolutionForm } from "@/components/forms/SolutionForm";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "ابتكرت حلًا؟",
  description: "اعرض حلك على صاحب المشكلة، وبنحاول نوصلكم ببعض.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function SolvePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.problem) ? params.problem[0] : params.problem;
  // نعبي رقم المشكلة من الرابط لو كان أرقام فقط
  const problemNumber = raw && /^\d{1,10}$/.test(raw) ? raw : "";

  return (
    <>
      <Header />
      <main className="page-shell form-page">
        <h1 className="form-title">ابتكرت حلًا؟ 💡</h1>
        <p className="section-caption">
          إذا حاب تعرض حلك على صاحب المشكلة، اكتب رقمها ووصف حلك وطريقة التواصل معك، وبنحاول نوصلكم ببعض.
        </p>
        <div className="form-window">
          <div className="window-bar">
            <span>حل جديد</span>
            <span className="window-controls" aria-hidden="true"><i /><i /><i /></span>
          </div>
          <SolutionForm initialProblemNumber={problemNumber} />
        </div>
      </main>
      <Footer />
    </>
  );
}