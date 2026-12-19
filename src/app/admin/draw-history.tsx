"use client";

import { AlertCircle, ArrowUpRight, History, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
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
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import {
  deleteSavedDraw,
  listSavedDraws,
  type SavedDraw,
} from "@/lib/draw-history";

type HistoryState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; draws: SavedDraw[] };

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function DrawHistory({ onOpen }: { onOpen: (draw: SavedDraw) => void }) {
  const [state, setState] = useState<HistoryState>({ status: "loading" });
  const [revision, setRevision] = useState(0);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listSavedDraws().then(
      (draws) => {
        if (active) setState({ status: "ready", draws });
      },
      () => {
        if (active) setState({ status: "error" });
      },
    );
    return () => {
      active = false;
    };
  }, [revision]);

  async function remove(draw: SavedDraw) {
    setDeleting(draw.id);
    try {
      await deleteSavedDraw(draw.id);
      setState((current) =>
        current.status === "ready"
          ? {
              status: "ready",
              draws: current.draws.filter((entry) => entry.id !== draw.id),
            }
          : current,
      );
      toast.success("Sorteio excluído do histórico.");
    } catch {
      toast.error("Não foi possível excluir o sorteio.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Os links ficam apenas neste navegador. Quem tiver um link poderá revelar
        o resultado; não compartilhe o acesso a este perfil.
      </p>
      {state.status === "loading" && (
        <div
          className="flex items-center justify-center gap-2 py-8"
          role="status"
        >
          <Spinner /> Carregando sorteios...
        </div>
      )}
      {state.status === "error" && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Histórico indisponível</AlertTitle>
          <AlertDescription>
            Não foi possível acessar o armazenamento do navegador.
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setState({ status: "loading" });
                setRevision((current) => current + 1);
              }}
            >
              Tentar novamente
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {state.status === "ready" && state.draws.length === 0 && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <History />
            </EmptyMedia>
            <EmptyTitle>Nenhum sorteio salvo</EmptyTitle>
            <EmptyDescription>
              Os próximos sorteios serão guardados automaticamente neste
              navegador.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      {state.status === "ready" &&
        state.draws.map((draw) => {
          const date = dateFormatter.format(draw.createdAt);
          return (
            <Card key={draw.id}>
              <CardHeader>
                <CardTitle className="break-words">{draw.giftRule}</CardTitle>
                <CardDescription>
                  {date} · {draw.participants.length} participantes
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() => onOpen(draw)}
                  disabled={deleting !== null}
                >
                  <ArrowUpRight /> Ver links
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={deleting !== null}
                    >
                      {deleting === draw.id ? <Spinner /> : <Trash2 />}
                      Excluir
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Excluir este sorteio?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Os links serão removidos deste navegador. Os links já
                        compartilhados continuarão funcionando.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        onClick={() => remove(draw)}
                      >
                        Excluir sorteio
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          );
        })}
    </div>
  );
}
