import { Gift, LogOut } from "lucide-react";
import Link from "next/link";

import { logout } from "@/app/admin/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function SiteHeader({
  showLogout = false,
  showHomeLink = true,
}: {
  showLogout?: boolean;
  showHomeLink?: boolean;
}) {
  const brand = (
    <>
      <Gift aria-hidden className="size-5 shrink-0 text-primary" />
      <span>Amigo Secreto</span>
    </>
  );

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
        {showLogout || !showHomeLink ? (
          <span className="flex min-w-0 items-center gap-2 font-semibold">
            {brand}
          </span>
        ) : (
          <Link
            href="/"
            className="flex min-h-11 min-w-0 items-center gap-2 rounded-md font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {brand}
          </Link>
        )}
        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          {showLogout && (
            <form action={logout}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut aria-hidden /> Sair
              </Button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
