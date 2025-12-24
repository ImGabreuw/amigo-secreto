"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast, Toaster } from "react-hot-toast"
import { ModeToggle } from "@/components/mode-toggle"
import { Confetti } from "@/components/confetti"
import { Gift, Lock, User, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { REGEXP_ONLY_DIGITS } from "input-otp"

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
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-muted-foreground text-lg">Carregando...</p>
                </div>
            </main>
        )
    }

    if (error || !gameInfo) {
        return (
            <main className="container mx-auto p-4 max-w-md min-h-screen flex items-center justify-center">
                <Card className="w-full">
                    <CardContent className="p-8 text-center">
                        <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                            <Gift className="h-8 w-8 text-destructive" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Ops!</h2>
                        <p className="text-muted-foreground mb-6 text-lg">{error ?? "Jogo não encontrado"}</p>
                        <Link href="/admin">
                            <Button variant="outline" size="lg" className="gap-2">
                                <ArrowLeft className="h-5 w-5" />
                                Voltar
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
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-foreground">
                        Amigo Secreto
                    </h1>
                    <ModeToggle />
                </div>

                <Card className="border-2 border-primary">
                    <CardHeader className="text-center pb-2">
                        <CardTitle className="text-xl">Você tirou...</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center space-y-6 pb-8">
                        <div className="py-6">
                            <p className="text-5xl font-bold text-primary">
                                {revealResult.drewName}
                            </p>
                        </div>

                        <div className="p-4 bg-secondary rounded-lg text-left">
                            <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                                <Gift className="h-4 w-4" />
                                Regra do presente:
                            </p>
                            <p className="text-base">{revealResult.giftRule}</p>
                        </div>

                        <p className="text-muted-foreground">
                            Divirta-se escolhendo o presente!
                        </p>
                    </CardContent>
                </Card>

                {showConfetti && <Confetti />}
                <Toaster position="bottom-center" />
            </main>
        )
    }

    return (
        <main className="container mx-auto p-4 max-w-md min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-foreground">
                    Amigo Secreto
                </h1>
                <ModeToggle />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-center text-xl">Descubra quem você tirou!</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-3">
                        <label className="text-base font-medium flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Selecione seu nome
                        </label>
                        <Select value={selectedName} onValueChange={setSelectedName}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selecione seu nome" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Selecione seu nome</SelectLabel>
                                    {gameInfo.participantNames.map((name) => (
                                        <SelectItem key={name} value={name}>
                                            {name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-3">
                        <label className="text-base font-medium flex items-center gap-2">
                            <Lock className="h-5 w-5" />
                            Seu código de acesso
                        </label>
                        <div className="flex justify-center">
                            <InputOTP
                                maxLength={6}
                                pattern={REGEXP_ONLY_DIGITS}
                                value={code}
                                onChange={(value) => setCode(value)}
                            >
                                <InputOTPGroup>
                                    <InputOTPSlot index={0} />
                                    <InputOTPSlot index={1} />
                                    <InputOTPSlot index={2} />
                                    <InputOTPSlot index={3} />
                                    <InputOTPSlot index={4} />
                                    <InputOTPSlot index={5} />
                                </InputOTPGroup>
                            </InputOTP>
                        </div>
                    </div>

                    {selectedName && code && (
                        <Button
                            onClick={handleReveal}
                            disabled={isRevealing}
                            size="lg"
                            className="w-full gap-2"
                        >
                            {isRevealing ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Revelando...
                                </>
                            ) : (
                                <>
                                    <Gift className="h-5 w-5" />
                                    Revelar meu Amigo Secreto
                                </>
                            )}
                        </Button>
                    )}

                    <p className="text-sm text-center text-muted-foreground">
                        O código foi enviado pelo organizador do jogo
                    </p>
                </CardContent>
            </Card>

            <Toaster position="bottom-center" />
        </main>
    )
}
