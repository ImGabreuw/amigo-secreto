"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast, Toaster } from "react-hot-toast"
import { ModeToggle } from "@/components/mode-toggle"
import { Copy, Users, ArrowLeft, Gift, Loader2, Calendar, Link as LinkIcon } from "lucide-react"
import Link from "next/link"

interface Participant {
    id: string
    name: string
    code: string
    drewName: string
}

interface GameDetails {
    id: string
    createdAt: string
    giftRule: string
    participants: Participant[]
}

export default function GameDetailsPage({
    params,
}: {
    params: Promise<{ uuid: string }>
}) {
    const [uuid, setUuid] = useState<string | null>(null)
    const [game, setGame] = useState<GameDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        void params.then(({ uuid }) => setUuid(uuid))
    }, [params])

    useEffect(() => {
        if (!uuid) return

        const fetchGame = async () => {
            try {
                const response = await fetch(`/api/admin/games/${uuid}`)
                if (!response.ok) {
                    if (response.status === 404) {
                        setError("Jogo não encontrado")
                    } else {
                        setError("Erro ao carregar o jogo")
                    }
                    return
                }
                const data = (await response.json()) as GameDetails
                setGame(data)
            } catch {
                setError("Erro ao carregar o jogo")
            } finally {
                setLoading(false)
            }
        }

        void fetchGame()
    }, [uuid])

    const getGameLink = () => {
        if (typeof window !== "undefined" && game) {
            return `${window.location.origin}/${game.id}`
        }
        return ""
    }

    const copyWhatsAppMessage = (participant: Participant) => {
        const link = getGameLink()
        const message = `🎄 *Amigo Secreto* 🎁

Olá, ${participant.name}!

Você foi incluído(a) no nosso Amigo Secreto!

🔗 *Link para ver quem você tirou:*
${link}

🔐 *Seu código de acesso:*
${participant.code}

📋 *Regra do presente:*
${game?.giftRule ?? ""}

Divirta-se escolhendo o presente! 🎅`

        void navigator.clipboard.writeText(message)
        toast.success(`Mensagem de ${participant.name} copiada!`)
    }

    if (loading) {
        return (
            <main className="container mx-auto p-4 max-w-2xl min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-muted-foreground text-lg">Carregando...</p>
                </div>
            </main>
        )
    }

    if (error || !game) {
        return (
            <main className="container mx-auto p-4 max-w-2xl min-h-screen flex items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardContent className="p-8 text-center">
                        <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                            <Gift className="h-8 w-8 text-destructive" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Ops!</h2>
                        <p className="text-muted-foreground mb-6 text-lg">{error ?? "Jogo não encontrado"}</p>
                        <Link href="/admin">
                            <Button variant="outline" size="lg" className="gap-2">
                                <ArrowLeft className="h-5 w-5" />
                                Voltar à lista
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </main>
        )
    }

    return (
        <main className="container mx-auto p-4 max-w-2xl min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                    <Link href="/admin">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <h1 className="text-2xl font-bold text-foreground">
                        Detalhes do Jogo
                    </h1>
                </div>
                <ModeToggle />
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Gift className="h-5 w-5" />
                            Informações do Jogo
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 bg-secondary rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Criado em:
                            </p>
                            <p className="text-base">{new Date(game.createdAt).toLocaleString("pt-BR")}</p>
                        </div>
                        <div className="p-4 bg-secondary rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                                <LinkIcon className="h-4 w-4" />
                                Link do jogo:
                            </p>
                            <code className="text-sm break-all">{getGameLink()}</code>
                        </div>
                        <div className="p-4 bg-secondary rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                                <Gift className="h-4 w-4" />
                                Regra do presente:
                            </p>
                            <p className="text-base">{game.giftRule}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Users className="h-5 w-5" />
                            Participantes ({game.participants.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-muted-foreground">
                            Clique no botão para copiar a mensagem pronta para enviar no WhatsApp:
                        </p>
                        <div className="space-y-3">
                            {game.participants.map((participant) => (
                                <Card key={participant.id}>
                                    <CardContent className="p-4 flex justify-between items-center">
                                        <div className="flex-1">
                                            <p className="font-medium text-base">{participant.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Código: <code className="bg-secondary px-2 py-0.5 rounded">{participant.code}</code>
                                            </p>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => copyWhatsAppMessage(participant)}
                                            className="gap-2"
                                        >
                                            <Copy className="h-4 w-4" />
                                            Copiar
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Toaster position="bottom-center" />
        </main>
    )
}
