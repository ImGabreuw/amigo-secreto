import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-md items-center px-4 py-12">
        <Card className="w-full text-center">
          <CardHeader>
            <h1 className="text-xl font-semibold">Página não encontrada</h1>
            <CardDescription>
              Confira o endereço ou peça um novo link ao organizador.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/">Voltar ao início</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
