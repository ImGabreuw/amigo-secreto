"use client";

import { AlertCircle, Gift, LockKeyhole } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { formatParticipantName } from "@/lib/participant-names";

import { revealDraw, type RevealState } from "./actions";

export function RevealCard() {
  const [state, setState] = useState<RevealState>({ status: "idle" });
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const reset = () => setState({ status: "idle" });
    window.addEventListener("hashchange", reset);
    return () => window.removeEventListener("hashchange", reset);
  }, []);

  function reveal() {
    const hash = window.location.hash;
    startTransition(async () => {
      try {
        const result = await revealDraw(hash.slice(1));
        if (window.location.hash === hash) setState(result);
      } catch {
        if (window.location.hash !== hash) return;
        setState({
          status: "error",
          message: "Não foi possível revelar o resultado. Tente novamente.",
        });
      }
    });
  }

  if (state.status === "success") {
    return (
      <Card className="w-full text-center" aria-live="polite">
        <CardHeader className="justify-items-center gap-4">
          <div className="rounded-xl bg-muted p-4">
            <Gift className="size-9" aria-hidden />
          </div>
          <CardDescription>
            Olá, {formatParticipantName(state.participant)}!
          </CardDescription>
          <h1 className="text-xl font-semibold tracking-tight">
            Você tirou...
          </h1>
          <p className="max-w-full break-words text-3xl font-bold tracking-tight">
            {formatParticipantName(state.drawnParticipant)}
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Separator />
          <div className="space-y-2">
            <h2 className="font-medium">Regra do presente</h2>
            <p className="whitespace-pre-wrap break-words text-muted-foreground">
              {state.giftRule}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setState({ status: "idle" })}
          >
            <LockKeyhole /> Ocultar resultado
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full text-center">
      <CardHeader className="justify-items-center gap-4">
        <div className="rounded-xl bg-muted p-4">
          <Gift className="size-9" aria-hidden />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Seu amigo secreto
        </h1>
        <CardDescription>
          Descubra quem você tirou. Mantenha o resultado em segredo!
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {state.status === "error" && (
          <Alert variant="destructive" className="text-left">
            <AlertCircle />
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}
        <Button type="button" size="lg" onClick={reveal} disabled={pending}>
          {pending ? <Spinner /> : <Gift />}
          {pending ? "Revelando..." : "Revelar meu amigo secreto"}
        </Button>
      </CardContent>
    </Card>
  );
}
