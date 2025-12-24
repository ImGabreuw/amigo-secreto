"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast, Toaster } from "react-hot-toast"
import { ModeToggle } from "@/components/mode-toggle"
import { motion, AnimatePresence } from "framer-motion"
import { Confetti } from "@/components/confetti"
import { Gift, Lock, User, Sparkles, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface GameInfo {
    id: string
    giftRule: string
    participantNames: string[]
}

interface RevealResult {
    drewName: string
    giftRule: string
}

export default function ParticipantPage({
    params,
}: {
    params: Promise<{ uuid: string }>
}) {
    const [uuid, setUuid] = useState<string | null>(null)
    const [gameInfo, setGameInfo] = useState<GameInfo | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [selectedName, setSelectedName] = useState("")
    const [code, setCode] = useState("")
    const [isRevealing, setIsRevealing] = useState(false)
    const [revealResult, setRevealResult] = useState<RevealResult | null>(null)
    const [showConfetti, setShowConfetti] = useState(false)

    // Resolve the params promise
    useEffect(() => {
        void params.then(({ uuid }) => setUuid(uuid))
    }, [params])

    useEffect(() => {
        if (!uuid) return

        const fetchGame = async () => {
            try {
                const response = await fetch(`/api/games/${uuid}`)
                if (!response.ok) {
                    if (response.status === 404) {
                        setError("Jogo não encontrado")
                    } else {
                        setError("Erro ao carregar o jogo")
                    }
                    return
                }
                const data = (await response.json()) as GameInfo
                setGameInfo(data)
            } catch {
                setError("Erro ao carregar o jogo")
            } finally {
                setLoading(false)
            }
        }

        void fetchGame()
    }, [uuid])

    const handleReveal = async () => {
        if (!selectedName) {
            toast.error("Selecione seu nome!")
            return
        }
        if (!code || code.length !== 6) {
            toast.error("Digite seu código de 6 dígitos!")
            return
        }

        setIsRevealing(true)
        try {
            const response = await fetch(`/api/games/${uuid}/reveal`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: selectedName, code }),
            })

            if (!response.ok) {
                const errorData = (await response.json()) as { error?: string }
                if (response.status === 401) {
                    toast.error("Código incorreto! Verifique e tente novamente.")
                } else {
                    toast.error(errorData.error ?? "Erro ao revelar o sorteio")
                }
                return
            }

            const result = (await response.json()) as RevealResult
            setRevealResult(result)
            setShowConfetti(true)
            setTimeout(() => setShowConfetti(false), 5000)
        } catch {
            toast.error("Erro ao revelar o sorteio")
        } finally {
            setIsRevealing(false)
        }
    }

    if (loading) {
        return (
            <main className="container mx-auto p-4 max-w-md min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin text-4xl mb-4">🎄</div>
                    <p className="text-muted-foreground">Carregando...</p>
                </div>
            </main>
        )
    }

    if (error || !gameInfo) {
        return (
            <main className="container mx-auto p-4 max-w-md min-h-screen flex items-center justify-center">
                <Card className="w-full">
                    <CardContent className="p-6 text-center">
                        <div className="text-4xl mb-4">😕</div>
                        <h2 className="text-xl font-bold mb-2">Ops!</h2>
                        <p className="text-muted-foreground mb-4">{error ?? "Jogo não encontrado"}</p>
                        <Link href="/">
                            <Button variant="outline" className="gap-2">
                                <ArrowLeft className="h-4 w-4" />
                                Voltar ao início
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </main>
        )
    }

    if (revealResult) {
        return (
            <main className="container mx-auto p-4 max-w-md min-h-screen">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-red-500 to-green-500 bg-clip-text text-transparent">
                        🎄 Amigo Secreto
                    </h1>
                    <ModeToggle />
                </div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.5,
                        type: "spring",
                        stiffness: 200
                    }}
                >
                    <Card className="border-2 border-green-500/50 bg-gradient-to-br from-green-500/10 to-red-500/10">
                        <CardHeader className="text-center pb-2">
                            <CardTitle className="flex flex-col items-center gap-2">
                                <Sparkles className="h-8 w-8 text-yellow-500" />
                                <span>Você tirou...</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-center space-y-6">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3, duration: 0.5 }}
                            >
                                <p className="text-4xl font-bold bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 bg-clip-text text-transparent py-4">
                                    {revealResult.drewName}
                                </p>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="p-4 bg-muted rounded-lg text-left"
                            >
                                <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                                    <Gift className="h-4 w-4" />
                                    Regra do presente:
                                </p>
                                <p className="text-sm">{revealResult.giftRule}</p>
                            </motion.div>

                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.9 }}
                                className="text-sm text-muted-foreground"
                            >
                                Divirta-se escolhendo o presente! 🎁
                            </motion.p>
                        </CardContent>
                    </Card>
                </motion.div>

                {showConfetti && <Confetti />}
                <Toaster position="bottom-center" />
            </main>
        )
    }

    return (
        <main className="container mx-auto p-4 max-w-md min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-500 to-green-500 bg-clip-text text-transparent">
                    🎄 Amigo Secreto
                </h1>
                <ModeToggle />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-center">Descubra quem você tirou!</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Selecione seu nome
                        </label>
                        <select
                            value={selectedName}
                            onChange={(e) => setSelectedName(e.target.value)}
                            className="w-full p-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                            <option value="">Escolha seu nome...</option>
                            {gameInfo.participantNames.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Lock className="h-4 w-4" />
                            Seu código de acesso (6 dígitos)
                        </label>
                        <Input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                            placeholder="Digite seu código"
                            className="text-center text-2xl tracking-[0.5em] font-mono"
                        />
                    </div>

                    <AnimatePresence>
                        {selectedName && code.length === 6 && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                            >
                                <Button
                                    onClick={handleReveal}
                                    disabled={isRevealing}
                                    className="w-full h-14 text-lg gap-2 bg-gradient-to-r from-red-500 to-green-500 hover:from-red-600 hover:to-green-600"
                                >
                                    {isRevealing ? (
                                        <>
                                            <span className="animate-spin">🎲</span>
                                            Revelando...
                                        </>
                                    ) : (
                                        <>
                                            <Gift className="h-5 w-5" />
                                            Revelar meu Amigo Secreto
                                        </>
                                    )}
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <p className="text-xs text-center text-muted-foreground">
                        O código foi enviado pelo organizador do jogo
                    </p>
                </CardContent>
            </Card>

            <Toaster position="bottom-center" />
        </main>
    )
}
