import { Gift } from "lucide-react";
import Link from "next/link";

import { PageLayout } from "@/components/page-layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <PageLayout>
      <Card className="text-center">
        <CardHeader className="justify-items-center gap-3">
          <div className="rounded-2xl bg-primary/10 p-4 text-primary">
            <Gift className="size-9" aria-hidden />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Organize seu amigo secreto
          </h1>
          <CardDescription className="text-base">
            Faça o sorteio e compartilhe os links.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Button asChild size="lg">
            <Link href="/admin">Acessar painel</Link>
          </Button>
          <p className="text-sm text-muted-foreground">
            Recebeu um link? Abra-o para descobrir seu amigo secreto!
          </p>
        </CardContent>
      </Card>
    </PageLayout>
  );
}
