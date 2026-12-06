import type { Metadata } from "next";
import { SuggestionForm } from "@/components/forms/SuggestionForm";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "اقتراحاتكم",
  description: "كيف نخلي حلّ أفضل؟ اكتب لنا اقتراحك.",
};

export default function SuggestionsPage() {
  return (
    <>
      <Header />
      <main className="page-shell form-page">
        <h1 className="form-title">كيف نخلي حلّ أفضل؟</h1>
        <div className="form-window">
          <div className="window-bar">
            <span>اقتراح جديد</span>
            <span className="window-controls" aria-hidden="true"><i /><i /><i /></span>
          </div>
          <SuggestionForm />
        </div>
      </main>
      <Footer />
    </>
  );
}