import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Invitation } from "@/components/home/Invitation";
import { LatestProblems } from "@/components/home/LatestProblems";
import { Stats } from "@/components/home/Stats";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Stats />
        <LatestProblems />
        <HowItWorks />
        <Invitation />
      </main>
      <Footer />
    </>
  );
}