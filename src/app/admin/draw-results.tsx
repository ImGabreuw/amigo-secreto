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
import { useState } from "react";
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
import { Badge } from "@/components/ui/badge";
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

function createMessage(participant: ParticipantLink) {
  const url = new URL("/reveal", window.location.origin);
  url.hash = participant.token;
  return `Olá, ${formatParticipantName(participant.name)}! O sorteio do amigo secreto foi realizado. Descubra quem você tirou:\n\n${url.toString()}\n\nNão compartilhe este link com outras pessoas.`;
}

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
    try {
      await navigator.clipboard.writeText(createMessage(participant));
      toast.success("Mensagem copiada!");
    } catch {
      toast.error("Não foi possível copiar. Você pode baixar os links.");
    }
  }

  function downloadLinks() {
    const messages = participants
      .map(createMessage)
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
          <CheckCircle2 className="size-6" aria-hidden />
          <h1 className="text-2xl font-semibold tracking-tight">
            {isNew ? "Sorteio concluído!" : "Sorteio salvo"}
          </h1>
        </div>
        <p className="text-muted-foreground">
          {new Intl.DateTimeFormat("pt-BR", {
            dateStyle: "short",
            timeStyle: "short",
          }).format(draw.createdAt)}{" "}
          · {draw.giftRule}
        </p>
      </div>
      {saved ? (
        <Alert role="status">
          <Info />
          <AlertTitle>Salvo neste navegador</AlertTitle>
          <AlertDescription>
            Reabra o sorteio na aba Sorteios salvos. Baixe uma cópia dos links
            para evitar perdê-los se os dados do navegador forem apagados.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Não foi possível salvar neste navegador</AlertTitle>
          <AlertDescription>
            O sorteio foi concluído e os links continuam disponíveis. Baixe uma
            cópia ou tente salvar novamente antes de sair.
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={retrySave}
              disabled={saving}
            >
              {saving && <Spinner />}
              {saving ? "Salvando..." : "Tentar salvar novamente"}
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Participantes{" "}
            <Badge variant="secondary">{participants.length}</Badge>
          </CardTitle>
          <CardDescription>
            Mensagens prontas para enviar pelo WhatsApp.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {participants.map((participant) => (
              <li
                key={participant.name}
                className="flex items-center justify-between gap-3 py-3"
              >
                <span className="min-w-0 break-words font-medium">
                  {formatParticipantName(participant.name)}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyMessage(participant)}
                  aria-label={`Copiar mensagem de ${formatParticipantName(participant.name)}`}
                >
                  <Copy /> Copiar mensagem
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Button type="button" size="lg" onClick={downloadLinks}>
        <Download /> Baixar todos os links
      </Button>
      {saved ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onHistory}
            className="flex-1"
          >
            <History /> Sorteios salvos
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            className="flex-1"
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
                Este sorteio não foi salvo. Os links continuarão funcionando,
                mas você perderá esta lista se não tiver baixado uma cópia.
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
    </div>
  );
}
