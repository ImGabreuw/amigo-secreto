"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast, Toaster } from "react-hot-toast"
import { ModeToggle } from "@/components/mode-toggle"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Gift, Users, Sparkles, ChevronRight, Calendar } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface ParticipantResult {
    name: string
    code: string
}

interface GameResult {
    gameId: string
    participants: ParticipantResult[]
}

interface GameListItem {
    id: string
    createdAt: string
    giftRule: string
    participants: { id: string; name: string }[]
}

export default function AdminPage() {
    const router = useRouter()
    const [games, setGames] = useState<GameListItem[]>([])
    const [loadingGames, setLoadingGames] = useState(true)

    // Form state
    const [participants, setParticipants] = useState<string[]>([])
    const [newParticipant, setNewParticipant] = useState("")
    const [giftRule, setGiftRule] = useState("")
    const [isCreating, setIsCreating] = useState(false)
    const [showForm, setShowForm] = useState(false)

    useEffect(() => {
        const fetchGames = async () => {
            try {
                const response = await fetch("/api/games")
                if (response.ok) {
                    const data = (await response.json()) as GameListItem[]
                    setGames(data)
                }
            } catch {
                toast.error("Erro ao carregar jogos")
            } finally {
                setLoadingGames(false)
            }
        }
        void fetchGames()
    }, [])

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
            toast.success("Jogo criado com sucesso! 🎉")

            // Redirect to the game details page
            router.push(`/admin/${result.gameId}`)
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erro ao criar o jogo")
        } finally {
            setIsCreating(false)
        }
    }

    const resetForm = () => {
        setParticipants([])
        setGiftRule("")
        setShowForm(false)
    }

    if (showForm) {
        return (
            <main className="container mx-auto p-4 max-w-2xl min-h-screen">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-red-500 to-green-500 bg-clip-text text-transparent">
                        🎄 Novo Jogo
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

                    <div className="flex gap-4">
                        <Button
                            onClick={resetForm}
                            variant="outline"
                            className="flex-1"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={createGame}
                            disabled={isCreating || participants.length < 3 || !giftRule.trim()}
                            className="flex-1 h-12 text-lg gap-2 bg-gradient-to-r from-red-500 to-green-500 hover:from-red-600 hover:to-green-600"
                        >
                            {isCreating ? (
                                <>
                                    <span className="animate-spin">🎲</span>
                                    Criando...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-5 w-5" />
                                    Criar e Sortear
                                </>
                            )}
                        </Button>
                    </div>
                </div>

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
                <Button
                    onClick={() => setShowForm(true)}
                    className="w-full h-14 text-lg gap-2 bg-gradient-to-r from-red-500 to-green-500 hover:from-red-600 hover:to-green-600"
                >
                    <Plus className="h-6 w-6" />
                    Criar Novo Jogo
                </Button>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Gift className="h-5 w-5" />
                            Jogos Criados ({games.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loadingGames ? (
                            <div className="text-center py-8">
                                <div className="animate-spin text-4xl mb-4">🎄</div>
                                <p className="text-muted-foreground">Carregando jogos...</p>
                            </div>
                        ) : games.length === 0 ? (
                            <p className="text-center text-muted-foreground py-8">
                                Nenhum jogo criado ainda. Clique no botão acima para criar seu primeiro jogo!
                            </p>
                        ) : (
                            <div className="space-y-3">
                                <AnimatePresence>
                                    {games.map((game, index) => (
                                        <motion.div
                                            key={game.id}
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <Link href={`/admin/${game.id}`}>
                                                <Card className="hover:border-green-500/50 transition-colors cursor-pointer">
                                                    <CardContent className="p-4 flex justify-between items-center">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                                <Calendar className="h-4 w-4" />
                                                                {new Date(game.createdAt).toLocaleDateString("pt-BR")}
                                                            </div>
                                                            <p className="font-medium line-clamp-1">{game.giftRule}</p>
                                                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                                                                <Users className="h-3 w-3" />
                                                                {game.participants.length} participantes
                                                            </p>
                                                        </div>
                                                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                                    </CardContent>
                                                </Card>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Toaster position="bottom-center" />
        </main>
    )
}
