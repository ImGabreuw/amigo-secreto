import { LockKeyhole } from "lucide-react";
import { redirect } from "next/navigation";

import { SiteHeader } from "@/components/site-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { isAdmin } from "@/lib/auth";

import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-md items-center px-4 py-12">
        <Card className="w-full">
          <CardHeader>
            <div className="mb-2 w-fit rounded-lg bg-muted p-3">
              <LockKeyhole className="size-5" aria-hidden />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Painel do organizador
            </h1>
            <CardDescription>
              Entre para criar e compartilhar sorteios.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
