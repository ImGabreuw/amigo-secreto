"use client";

import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  History,
  Info,
  Plus,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { ParticipantLink } from "@/lib/draw";
import type { SavedDraw } from "@/lib/draw-history";
import { formatParticipantName } from "@/lib/participant-names";
import { createParticipantMessage } from "@/lib/participant-message";

export function DrawResults({
  draw,
  isNew,
  saved,
  onRetrySave,
  onReset,
  onHistory,
}: {
  draw: SavedDraw;
  isNew: boolean;
  saved: boolean;
  onRetrySave: () => Promise<void>;
  onReset: () => void;
  onHistory: () => void;
}) {
  const { participants } = draw;
  const [saving, setSaving] = useState(false);
  const [copyState, setCopyState] = useState<{
    name: string;
    status: "copying" | "copied" | "error";
  } | null>(null);

  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [draw.id]);

  async function retrySave() {
    setSaving(true);
    try {
      await onRetrySave();
      toast.success("Sorteio salvo neste navegador.");
    } catch {
      toast.error("Não foi possível salvar o sorteio. Baixe os links.");
    } finally {
      setSaving(false);
    }
  }

  async function copyMessage(participant: ParticipantLink) {
    setCopyState({ name: participant.name, status: "copying" });
    try {
      await navigator.clipboard.writeText(
        createParticipantMessage(participant, window.location.origin),
      );
      setCopyState({ name: participant.name, status: "copied" });
    } catch {
      setCopyState({ name: participant.name, status: "error" });
    }
  }

  function downloadLinks() {
    const messages = participants
      .map((participant) =>
        createParticipantMessage(participant, window.location.origin),
      )
      .join("\n\n--------------------\n\n");
    const blob = new Blob([messages], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "secret-santa-links.txt";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-6 shrink-0 text-primary" aria-hidden />
          <h1
            ref={heading}
            tabIndex={-1}
            className="rounded-md text-2xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            {isNew ? "Sorteio concluído!" : "Sorteio salvo"}
          </h1>
        </div>
        <p className="text-muted-foreground">
          {new Intl.DateTimeFormat("pt-BR", {
            dateStyle: "short",
            timeStyle: "short",
          }).format(draw.createdAt)}{" "}
          · {participants.length} participantes
        </p>
        <p className="wrap-anywhere whitespace-pre-wrap text-sm text-muted-foreground">
          {draw.giftRule}
        </p>
      </div>
      {saved ? (
        <Alert role="status">
          <Info />
          <AlertTitle>Salvo neste navegador</AlertTitle>
          <AlertDescription>
            Baixe uma cópia dos links para não perdê-los.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Não foi possível salvar neste navegador</AlertTitle>
          <AlertDescription>
            O sorteio foi concluído e os links continuam disponíveis. Baixe uma
            cópia ou tente salvar novamente.
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-2 w-full sm:w-auto"
              onClick={retrySave}
              disabled={saving}
            >
              {saving && <Spinner />}
              {saving ? "Salvando..." : "Tentar salvar novamente"}
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <Button type="button" size="lg" onClick={downloadLinks}>
        <Download aria-hidden /> Baixar todos os links
      </Button>
      {saved ? (
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onHistory}
            className="w-full"
          >
            <History /> Sorteios salvos
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            className="w-full"
          >
            <Plus /> Novo sorteio
          </Button>
        </div>
      ) : (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="outline" disabled={saving}>
              <Plus /> Novo sorteio
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Iniciar outro sorteio?</AlertDialogTitle>
              <AlertDialogDescription>
                Este sorteio não foi salvo. Baixe os links antes de sair para
                não perder a lista.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={onReset}>
                Criar novo sorteio
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Participantes</CardTitle>
          <CardDescription>
            Copie a mensagem para enviar pelo WhatsApp.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p role="status" className="sr-only">
            {copyState?.status === "copied"
              ? `Mensagem de ${formatParticipantName(copyState.name)} copiada.`
              : ""}
          </p>
          <ul className="divide-y">
            {participants.map((participant) => {
              const status =
                copyState?.name === participant.name
                  ? copyState.status
                  : undefined;
              const copied = status === "copied";

              return (
                <li key={participant.name} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 flex-1 wrap-anywhere font-medium">
                      {formatParticipantName(participant.name)}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => copyMessage(participant)}
                      disabled={copyState?.status === "copying"}
                      aria-label={`${copied ? "Copiado. " : ""}Copiar mensagem de ${formatParticipantName(participant.name)}`}
                    >
                      {copied ? (
                        <CheckCircle2 aria-hidden />
                      ) : status === "copying" ? (
                        <Spinner aria-hidden />
                      ) : (
                        <Copy aria-hidden />
                      )}
                      {copied
                        ? "Copiado"
                        : status === "copying"
                          ? "Copiando..."
                          : "Copiar"}
                    </Button>
                  </div>
                  {status === "error" && (
                    <p role="alert" className="mt-2 text-sm text-destructive">
                      Não foi possível copiar. Baixe os links.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
