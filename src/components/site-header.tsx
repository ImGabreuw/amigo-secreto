import { Gift, LogOut } from "lucide-react";
import Link from "next/link";

import { logout } from "@/app/admin/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function SiteHeader({ showLogout = false }: { showLogout?: boolean }) {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {showLogout ? (
          <span className="flex items-center gap-2 font-semibold">
            <Gift aria-hidden className="size-5" />
            Amigo Secreto
          </span>
        ) : (
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Gift aria-hidden className="size-5" />
            Amigo Secreto
          </Link>
        )}
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {showLogout && (
            <form action={logout}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut />
                Sair
              </Button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
