import { redirect } from "next/navigation";

import { PageLayout } from "@/components/page-layout";
import { isAdmin } from "@/lib/auth";

import { DrawCreator } from "./draw-creator";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <PageLayout wide showLogout>
      <DrawCreator />
    </PageLayout>
  );
}
