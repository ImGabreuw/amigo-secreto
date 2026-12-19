"use client";

import { AlertCircle, Gift, Users } from "lucide-react";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

import { generateDraw, type CreateDrawState } from "./actions";
import { DrawResults } from "./draw-results";

const initialState: CreateDrawState = { status: "idle" };

export function DrawCreator() {
  const [drawNumber, setDrawNumber] = useState(0);
  return (
    <DrawForm
      key={drawNumber}
      onReset={() => setDrawNumber((number) => number + 1)}
    />
  );
}

function DrawForm({ onReset }: { onReset: () => void }) {
  const [state, action, pending] = useActionState(generateDraw, initialState);
  const [names, setNames] = useState("");
  const [giftRule, setGiftRule] = useState("");
  const count = names.split(/\r?\n/).filter((name) => name.trim()).length;

  if (state.status === "success") {
    return <DrawResults participants={state.participants} onReset={onReset} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Novo sorteio</h1>
        <p className="text-muted-foreground">
          Adicione os participantes e defina a regra do presente.
        </p>
      </div>
      <form action={action} className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-5" aria-hidden />
              Participantes
            </CardTitle>
            <CardDescription>
              Adicione de 3 a 100 pessoas, uma por linha.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="participantNames">
                  Nomes dos participantes
                </FieldLabel>
                <Textarea
                  id="participantNames"
                  name="participantNames"
                  placeholder={"Ana\nBruno\nCamila"}
                  rows={6}
                  maxLength={8000}
                  value={names}
                  onChange={(event) => setNames(event.target.value)}
                  required
                  disabled={pending}
                />
                <FieldDescription aria-live="polite">
                  {count} {count === 1 ? "participante" : "participantes"}
                </FieldDescription>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="size-5" aria-hidden />
              Regra do presente
            </CardTitle>
            <CardDescription>
              O que todos precisam saber sobre a troca.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Field>
              <FieldLabel htmlFor="giftRule">Regra</FieldLabel>
              <Textarea
                id="giftRule"
                name="giftRule"
                placeholder="Ex.: presentes de até R$ 100"
                value={giftRule}
                onChange={(event) => setGiftRule(event.target.value)}
                maxLength={300}
                required
                disabled={pending}
              />
              <FieldDescription>
                {giftRule.length}/300 caracteres
              </FieldDescription>
            </Field>
          </CardContent>
        </Card>
        {state.status === "error" && (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={pending || count < 3 || count > 100 || !giftRule.trim()}
        >
          {pending ? <Spinner /> : <Gift />}
          {pending ? "Sorteando..." : "Realizar sorteio"}
        </Button>
      </form>
    </div>
  );
}
