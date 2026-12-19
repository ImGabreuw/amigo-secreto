import { SiteHeader } from "@/components/site-header";

import { RevealCard } from "./reveal-card";

export default function RevealPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-md items-center px-4 py-12">
        <RevealCard />
      </main>
    </>
  );
}
