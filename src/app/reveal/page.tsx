import { PageLayout } from "@/components/page-layout";

import { RevealCard } from "./reveal-card";

export default function RevealPage() {
  return (
    <PageLayout showHomeLink={false}>
      <RevealCard />
    </PageLayout>
  );
}
