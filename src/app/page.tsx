import { Gift, LockKeyhole } from "lucide-react";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-md items-center px-4 py-12">
        <Card className="w-full text-center">
          <CardHeader className="justify-items-center gap-4">
            <div className="rounded-xl bg-muted p-4">
              <Gift className="size-8" aria-hidden />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Amigo Secreto
            </h1>
            <CardDescription>
              Organize o sorteio e envie um link individual para cada
              participante.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button asChild size="lg">
              <Link href="/admin">
                <LockKeyhole />
                Acessar painel
              </Link>
            </Button>
            <p className="text-sm text-muted-foreground">
              Vai participar de um sorteio? Abra o link enviado pelo
              organizador.
            </p>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
