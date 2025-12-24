"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast, Toaster } from "react-hot-toast"
import { ModeToggle } from "@/components/mode-toggle"
import { motion, AnimatePresence } from "framer-motion"
import { Copy, Users, Sparkles, ArrowLeft, Gift } from "lucide-react"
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
                    <div className="animate-spin text-4xl mb-4">🎄</div>
                    <p className="text-muted-foreground">Carregando...</p>
                </div>
            </main>
        )
    }

    if (error || !game) {
        return (
            <main className="container mx-auto p-4 max-w-2xl min-h-screen flex items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardContent className="p-6 text-center">
                        <div className="text-4xl mb-4">😕</div>
                        <h2 className="text-xl font-bold mb-2">Ops!</h2>
                        <p className="text-muted-foreground mb-4">{error ?? "Jogo não encontrado"}</p>
                        <Link href="/admin">
                            <Button variant="outline" className="gap-2">
                                <ArrowLeft className="h-4 w-4" />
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
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <Link href="/admin">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-red-500 to-green-500 bg-clip-text text-transparent">
                        🎄 Detalhes do Jogo
                    </h1>
                </div>
                <ModeToggle />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
            >
                <Card className="mb-6 border-2 border-green-500/30 bg-gradient-to-br from-green-500/10 to-red-500/10">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-yellow-500" />
                            Informações do Jogo
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground mb-2">Criado em:</p>
                            <p className="text-sm">{new Date(game.createdAt).toLocaleString("pt-BR")}</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground mb-2">Link do jogo:</p>
                            <code className="text-sm break-all">{getGameLink()}</code>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                                <Gift className="h-4 w-4" />
                                Regra do presente:
                            </p>
                            <p className="text-sm">{game.giftRule}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Participantes ({game.participants.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground mb-4">
                            Clique no botão para copiar a mensagem pronta para enviar no WhatsApp:
                        </p>
                        <AnimatePresence>
                            {game.participants.map((participant, index) => (
                                <motion.div
                                    key={participant.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Card className="mb-2 hover:border-green-500/50 transition-colors">
                                        <CardContent className="p-4 flex justify-between items-center">
                                            <div className="flex-1">
                                                <p className="font-medium">{participant.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    Código: <code className="bg-muted px-2 py-0.5 rounded">{participant.code}</code>
                                                </p>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => copyWhatsAppMessage(participant)}
                                                className="flex items-center gap-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                                            >
                                                <Copy className="h-4 w-4" />
                                                Copiar Mensagem
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </CardContent>
                </Card>
            </motion.div>

            <Toaster position="bottom-center" />
        </main>
    )
}
