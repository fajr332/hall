import { Lightbulb } from "lucide-react";
import { siteConfig } from "@/lib/site";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-start justify-center gap-4 px-6">
      <Lightbulb aria-hidden className="size-10 text-brand" />
      <h1 className="font-heading text-3xl font-bold leading-normal sm:text-5xl">
        {siteConfig.headline}
      </h1>
      <p className="text-lg text-muted">{siteConfig.description}</p>
    </main>
  );
}