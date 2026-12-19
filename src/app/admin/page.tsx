import { redirect } from "next/navigation";

import { SiteHeader } from "@/components/site-header";
import { isAdmin } from "@/lib/auth";

import { DrawCreator } from "./draw-creator";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <>
      <SiteHeader showLogout />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <DrawCreator />
      </main>
    </>
  );
}
