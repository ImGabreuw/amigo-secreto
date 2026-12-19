"use client";

import { CheckCircle2, Copy, Download, Info, Plus } from "lucide-react";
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
import type { ParticipantLink } from "@/lib/draw";

function createMessage(participant: ParticipantLink) {
  const url = new URL("/reveal", window.location.origin);
  url.hash = participant.token;
  return `Olá, ${participant.name}! O sorteio do amigo secreto foi realizado. Descubra quem você tirou:\n\n${url.toString()}\n\nNão compartilhe este link com outras pessoas.`;
}

export function DrawResults({
  participants,
  onReset,
}: {
  participants: ParticipantLink[];
  onReset: () => void;
}) {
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
            Sorteio concluído!
          </h1>
        </div>
        <p className="text-muted-foreground">
          Envie a mensagem individual para cada participante.
        </p>
      </div>
      <Alert>
        <Info />
        <AlertTitle>Guarde os links</AlertTitle>
        <AlertDescription>
          Baixe os links antes de sair desta página. O sorteio não fica
          armazenado e cada link permite revelar um resultado.
        </AlertDescription>
      </Alert>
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
                  {participant.name}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyMessage(participant)}
                  aria-label={`Copiar mensagem de ${participant.name}`}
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
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button type="button" variant="outline">
            <Plus /> Novo sorteio
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Iniciar outro sorteio?</AlertDialogTitle>
            <AlertDialogDescription>
              Os links atuais continuarão funcionando, mas esta lista não ficará
              disponível após sair.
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
    </div>
  );
}
