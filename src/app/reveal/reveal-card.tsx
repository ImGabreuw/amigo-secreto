"use client";

import { AlertCircle, Gift, LockKeyhole } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { formatParticipantName } from "@/lib/participant-names";

import { revealDraw, type RevealState } from "./actions";

export function RevealCard() {
  const [state, setState] = useState<RevealState>({ status: "idle" });
  const [pending, startTransition] = useTransition();
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const revealButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    const reset = () => setState({ status: "idle" });
    window.addEventListener("hashchange", reset);
    return () => window.removeEventListener("hashchange", reset);
  }, []);

  useEffect(() => {
    if (state.status === "success") {
      resultHeading.current?.focus();
      restoreFocus.current = true;
    } else if (restoreFocus.current) {
      revealButton.current?.focus();
      restoreFocus.current = false;
    }
  }, [state.status]);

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
          message: "Não conseguimos revelar a surpresa. Tente novamente!",
        });
      }
    });
  }

  return (
    <Card className="text-center">
      <CardHeader className="min-w-0 justify-items-center gap-3">
        <div className="rounded-2xl bg-primary/10 p-4 text-primary">
          <Gift className="size-10" aria-hidden />
        </div>
        {state.status === "success" ? (
          <>
            <p className="w-full wrap-anywhere text-base text-muted-foreground">
              Olá, {formatParticipantName(state.participant)}!
            </p>
            <h1
              ref={resultHeading}
              tabIndex={-1}
              className="w-full wrap-anywhere rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span className="block text-base font-medium">Você tirou...</span>
              <span className="mt-2 block text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                {formatParticipantName(state.drawnParticipant)}
              </span>
            </h1>
            <p className="text-base text-muted-foreground">
              Guarde a surpresa!
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-semibold tracking-tight">
              Seu amigo secreto
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              A surpresa está pronta. Vamos descobrir?
            </p>
          </>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {state.status === "success" ? (
          <>
            <div className="space-y-2 rounded-lg bg-muted p-4 text-left">
              <h2 className="font-semibold">Regra do presente</h2>
              <p className="wrap-anywhere whitespace-pre-wrap leading-relaxed">
                {state.giftRule}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setState({ status: "idle" })}
            >
              <LockKeyhole aria-hidden /> Ocultar resultado
            </Button>
          </>
        ) : (
          <>
            {state.status === "error" && (
              <Alert variant="destructive" className="text-left">
                <AlertCircle aria-hidden />
                <AlertDescription>{state.message}</AlertDescription>
              </Alert>
            )}
            <Button
              ref={revealButton}
              type="button"
              size="lg"
              onClick={reveal}
              disabled={pending}
            >
              {pending && <Spinner aria-hidden />}
              {pending ? "Revelando..." : "Revelar meu amigo secreto"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
