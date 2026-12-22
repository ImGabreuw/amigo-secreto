import { redirect } from "next/navigation";

import { PageLayout } from "@/components/page-layout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { isAdmin } from "@/lib/auth";

import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <PageLayout>
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold tracking-tight">
            Painel do organizador
          </h1>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </PageLayout>
  );
}
