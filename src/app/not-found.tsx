import Link from "next/link";

import { PageLayout } from "@/components/page-layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export default function NotFound() {
  return (
    <PageLayout>
      <Card>
        <CardHeader>
          <h1 className="text-xl font-semibold">Página não encontrada</h1>
          <CardDescription className="text-base">
            Confira o endereço ou peça outro link ao organizador.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="lg" className="w-full">
            <Link href="/">Voltar ao início</Link>
          </Button>
        </CardContent>
      </Card>
    </PageLayout>
  );
}
