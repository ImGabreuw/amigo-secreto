"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast, Toaster } from "react-hot-toast"
import { ModeToggle } from "@/components/mode-toggle"
import { motion, AnimatePresence } from "framer-motion"
import { Copy, Plus, Trash2, Gift, Users, Sparkles } from "lucide-react"

interface ParticipantResult {
    name: string
    code: string
}

interface GameResult {
    gameId: string
    participants: ParticipantResult[]
}

export default function AdminPage() {
    const [participants, setParticipants] = useState<string[]>([])
    const [newParticipant, setNewParticipant] = useState("")
    const [giftRule, setGiftRule] = useState("")
    const [isCreating, setIsCreating] = useState(false)
    const [gameResult, setGameResult] = useState<GameResult | null>(null)

    const addParticipant = () => {
        const trimmed = newParticipant.trim()
        if (trimmed && !participants.includes(trimmed)) {
            setParticipants([...participants, trimmed])
            setNewParticipant("")
            toast.success("Participante adicionado!")
        } else if (participants.includes(trimmed)) {
            toast.error("Este nome já foi adicionado!")
        } else {
            toast.error("Digite um nome válido!")
        }
    }

    const removeParticipant = (name: string) => {
        setParticipants(participants.filter((p) => p !== name))
        toast.success("Participante removido!")
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            addParticipant()
        }
    }

    const createGame = async () => {
        if (participants.length < 3) {
            toast.error("Adicione pelo menos 3 participantes!")
            return
        }
        if (!giftRule.trim()) {
            toast.error("Defina a regra do presente!")
            return
        }

        setIsCreating(true)
        try {
            const response = await fetch("/api/games", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    giftRule: giftRule.trim(),
                    participantNames: participants,
                }),
            })

            if (!response.ok) {
                const errorData = (await response.json()) as { error?: string }
                throw new Error(errorData.error ?? "Erro ao criar o jogo")
            }

            const result = (await response.json()) as GameResult
            setGameResult(result)
            toast.success("Jogo criado com sucesso! 🎉")
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erro ao criar o jogo")
        } finally {
            setIsCreating(false)
        }
    }

    const getGameLink = () => {
        if (typeof window !== "undefined" && gameResult) {
            return `${window.location.origin}/${gameResult.gameId}`
        }
        return ""
    }

    const copyWhatsAppMessage = (participant: ParticipantResult) => {
        const link = getGameLink()
        const message = `🎄 *Amigo Secreto* 🎁

Olá, ${participant.name}!

Você foi incluído(a) no nosso Amigo Secreto!

🔗 *Link para ver quem você tirou:*
${link}

🔐 *Seu código de acesso:*
${participant.code}

📋 *Regra do presente:*
${giftRule}

Divirta-se escolhendo o presente! 🎅`

        void navigator.clipboard.writeText(message)
        toast.success(`Mensagem de ${participant.name} copiada!`)
    }

    const newGame = () => {
        setGameResult(null)
        setParticipants([])
        setGiftRule("")
    }

    if (gameResult) {
        return (
            <main className="container mx-auto p-4 max-w-2xl min-h-screen">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-red-500 to-green-500 bg-clip-text text-transparent">
                        🎄 Jogo Criado!
                    </h1>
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
                                Sorteio realizado com sucesso!
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm text-muted-foreground mb-2">Link do jogo:</p>
                                <code className="text-sm break-all">{getGameLink()}</code>
                            </div>
                            <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm text-muted-foreground mb-2">Regra do presente:</p>
                                <p className="text-sm">{giftRule}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Envie para os participantes
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground mb-4">
                                Clique no botão para copiar a mensagem pronta para enviar no WhatsApp:
                            </p>
                            <AnimatePresence>
                                {gameResult.participants.map((participant, index) => (
                                    <motion.div
                                        key={participant.name}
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

                    <Button
                        onClick={newGame}
                        variant="outline"
                        className="w-full mt-6"
                    >
                        Criar Novo Jogo
                    </Button>
                </motion.div>
                <Toaster position="bottom-center" />
            </main>
        )
    }

    return (
        <main className="container mx-auto p-4 max-w-2xl min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-red-500 to-green-500 bg-clip-text text-transparent">
                    🎄 Amigo Secreto - Admin
                </h1>
                <ModeToggle />
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Participantes ({participants.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex gap-2">
                            <Input
                                type="text"
                                value={newParticipant}
                                onChange={(e) => setNewParticipant(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Nome do participante"
                                className="flex-1"
                            />
                            <Button onClick={addParticipant} className="gap-2">
                                <Plus className="h-4 w-4" />
                                Adicionar
                            </Button>
                        </div>

                        <AnimatePresence>
                            {participants.length === 0 ? (
                                <p className="text-center text-muted-foreground py-8">
                                    Adicione pelo menos 3 participantes
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {participants.map((name, index) => (
                                        <motion.div
                                            key={name}
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <Card className="hover:border-destructive/50 transition-colors">
                                                <CardContent className="p-3 flex justify-between items-center">
                                                    <span className="flex items-center gap-2">
                                                        <span className="text-muted-foreground text-sm">{index + 1}.</span>
                                                        {name}
                                                    </span>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeParticipant(name)}
                                                        className="text-destructive hover:bg-destructive/10"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </AnimatePresence>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Gift className="h-5 w-5" />
                            Regra do Presente
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <textarea
                            value={giftRule}
                            onChange={(e) => setGiftRule(e.target.value)}
                            placeholder="Ex: Valor máximo de R$ 100,00. Presentes criativos são bem-vindos!"
                            className="w-full min-h-[100px] p-3 rounded-md border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                    </CardContent>
                </Card>

                <Button
                    onClick={createGame}
                    disabled={isCreating || participants.length < 3 || !giftRule.trim()}
                    className="w-full h-12 text-lg gap-2 bg-gradient-to-r from-red-500 to-green-500 hover:from-red-600 hover:to-green-600"
                >
                    {isCreating ? (
                        <>
                            <span className="animate-spin">🎲</span>
                            Criando jogo...
                        </>
                    ) : (
                        <>
                            <Sparkles className="h-5 w-5" />
                            Criar Jogo e Sortear
                        </>
                    )}
                </Button>
            </div>

            <Toaster position="bottom-center" />
        </main>
    )
}
