"use client";

import { AlertCircle, Gift } from "lucide-react";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { ParticipantLink } from "@/lib/draw";
import { saveDraw, type SavedDraw } from "@/lib/draw-history";
import {
  hasUniqueParticipantNames,
  splitParticipantNames,
} from "@/lib/participant-names";
import { drawFormSchema } from "@/lib/schemas";

import { generateDraw, type CreateDrawState } from "./actions";
import { DrawHistory } from "./draw-history";
import { DrawResults } from "./draw-results";

const initialState: CreateDrawState = { status: "idle" };

type Selection = {
  draw: SavedDraw;
  isNew: boolean;
  saved: boolean;
};

export function DrawCreator() {
  const [tab, setTab] = useState("create");
  const [selection, setSelection] = useState<Selection | null>(null);

  async function handleCreated(
    participants: ParticipantLink[],
    giftRule: string,
  ) {
    const draw: SavedDraw = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      giftRule,
      participants,
    };
    let saved = false;
    try {
      await saveDraw(draw);
      saved = true;
    } catch (error) {
      console.warn(
        "Failed to save draw in IndexedDB.",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
    setSelection({ draw, isNew: true, saved });
  }

  async function retrySave() {
    if (!selection) return;
    await saveDraw(selection.draw);
    setSelection((current) =>
      current?.draw.id === selection.draw.id
        ? { ...current, saved: true }
        : current,
    );
  }

  function openTab(value: string) {
    setSelection(null);
    setTab(value);
  }

  if (selection) {
    return (
      <DrawResults
        draw={selection.draw}
        isNew={selection.isNew}
        saved={selection.saved}
        onRetrySave={retrySave}
        onReset={() => openTab("create")}
        onHistory={() => openTab("history")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Sorteios</h1>
      <Tabs value={tab} onValueChange={setTab} className="gap-4">
        <TabsList className="w-full" aria-label="Sorteios">
          <TabsTrigger value="create">Novo sorteio</TabsTrigger>
          <TabsTrigger value="history">Sorteios salvos</TabsTrigger>
        </TabsList>
        <TabsContent
          value="create"
          forceMount
          className="data-[state=inactive]:hidden"
        >
          <DrawForm onCreated={handleCreated} />
        </TabsContent>
        <TabsContent value="history">
          <DrawHistory
            onOpen={(draw) => setSelection({ draw, isNew: false, saved: true })}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function getParticipantNamesError(
  input: string,
  participants: readonly string[],
  valid: boolean,
): string | undefined {
  if (!input || valid) return undefined;
  if (!hasUniqueParticipantNames(participants)) {
    return "Há nomes repetidos.";
  }
  if (participants.length < 3 || participants.length > 100) {
    return "Informe de 3 a 100 participantes.";
  }
  return "Confira os nomes informados (até 60 caracteres).";
}

function DrawForm({
  onCreated,
}: {
  onCreated: (
    participants: ParticipantLink[],
    giftRule: string,
  ) => Promise<void>;
}) {
  const [state, action, pending] = useActionState(
    async (
      previousState: CreateDrawState,
      formData: FormData,
    ): Promise<CreateDrawState> => {
      const result = await generateDraw(previousState, formData);
      if (result.status === "success") {
        await onCreated(
          result.participants,
          String(formData.get("giftRule")).trim(),
        );
      }
      return result;
    },
    initialState,
  );
  const [names, setNames] = useState("");
  const [giftRule, setGiftRule] = useState("");
  const participants = splitParticipantNames(names);
  const count = participants.length;
  const namesValidation =
    drawFormSchema.shape.participantNames.safeParse(names);
  const giftRuleValidation = drawFormSchema.shape.giftRule.safeParse(giftRule);
  const namesError = getParticipantNamesError(
    names,
    participants,
    namesValidation.success,
  );
  const giftRuleError =
    giftRule && !giftRuleValidation.success
      ? "Informe uma regra de até 300 caracteres."
      : undefined;
  const canSubmit =
    !pending && namesValidation.success && giftRuleValidation.success;

  return (
    <Card>
      <CardContent>
        <form
          action={action}
          onSubmit={(event) => {
            if (!canSubmit) event.preventDefault();
          }}
          className="flex flex-col gap-5"
        >
          <FieldGroup>
            <Field data-invalid={!!namesError}>
              <FieldLabel htmlFor="participantNames">
                Nomes dos participantes
              </FieldLabel>
              <FieldDescription id="participant-help">
                3 a 100 nomes, um por linha.
              </FieldDescription>
              <Textarea
                id="participantNames"
                name="participantNames"
                placeholder={"ANA\nBRUNO\nCAMILA"}
                className="min-h-32 max-h-72 resize-y uppercase"
                rows={5}
                maxLength={8000}
                value={names}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => setNames(event.target.value)}
                onBlur={() => setNames(participants.join("\n"))}
                aria-invalid={!!namesError}
                aria-describedby={
                  namesError
                    ? "participant-help participant-count participant-error"
                    : "participant-help participant-count"
                }
                required
                disabled={pending}
              />
              <FieldDescription id="participant-count" aria-live="polite">
                {count} {count === 1 ? "participante" : "participantes"}
              </FieldDescription>
              <FieldError id="participant-error">{namesError}</FieldError>
            </Field>
            <Field data-invalid={!!giftRuleError}>
              <FieldLabel htmlFor="giftRule">Regra do presente</FieldLabel>
              <Textarea
                id="giftRule"
                name="giftRule"
                placeholder="Ex.: presentes de até R$ 100"
                className="min-h-24 max-h-48 resize-y"
                rows={3}
                value={giftRule}
                onChange={(event) => setGiftRule(event.target.value)}
                onBlur={() => setGiftRule(giftRule.trim())}
                aria-invalid={!!giftRuleError}
                aria-describedby={
                  giftRuleError
                    ? "gift-rule-count gift-rule-error"
                    : "gift-rule-count"
                }
                maxLength={300}
                required
                disabled={pending}
              />
              <FieldDescription id="gift-rule-count">
                {giftRule.length}/300 caracteres
              </FieldDescription>
              <FieldError id="gift-rule-error">{giftRuleError}</FieldError>
            </Field>
          </FieldGroup>
          {state.status === "error" && (
            <Alert variant="destructive">
              <AlertCircle aria-hidden />
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" size="lg" disabled={!canSubmit}>
            {pending ? <Spinner aria-hidden /> : <Gift aria-hidden />}
            {pending ? "Sorteando..." : "Realizar sorteio"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
