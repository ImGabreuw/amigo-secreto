import type { ReactNode } from "react";

import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";

export function PageLayout({
  children,
  wide = false,
  showLogout = false,
  showHomeLink = true,
}: {
  children: ReactNode;
  wide?: boolean;
  showLogout?: boolean;
  showHomeLink?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader showLogout={showLogout} showHomeLink={showHomeLink} />
      <main
        className={cn(
          "mx-auto w-full min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-10",
          wide ? "max-w-2xl" : "flex max-w-md flex-col justify-center",
        )}
      >
        {children}
      </main>
    </div>
  );
}
