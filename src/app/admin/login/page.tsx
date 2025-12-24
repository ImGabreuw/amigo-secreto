"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast, Toaster } from "react-hot-toast"
import { ModeToggle } from "@/components/mode-toggle"
import { Lock, User, Loader2, LogIn } from "lucide-react"
import { useRouter } from "next/navigation"

export default function LoginPage() {
    const router = useRouter()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!username.trim() || !password.trim()) {
            toast.error("Preencha todos os campos")
            return
        }

        setIsLoading(true)
        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            })

            if (!response.ok) {
                const data = (await response.json()) as { error?: string }
                throw new Error(data.error ?? "Erro ao fazer login")
            }

            router.push("/admin")
            router.refresh()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erro ao fazer login")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main className="container mx-auto p-4 max-w-md min-h-screen flex items-center justify-center">
            <div className="w-full">
                <div className="flex justify-end mb-4">
                    <ModeToggle />
                </div>

                <Card>
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl">Painel Admin</CardTitle>
                        <p className="text-muted-foreground">Faça login para continuar</p>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-base font-medium flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Usuário
                                </label>
                                <Input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Digite seu usuário"
                                    className="h-12"
                                    autoComplete="username"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-base font-medium flex items-center gap-2">
                                    <Lock className="h-4 w-4" />
                                    Senha
                                </label>
                                <Input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Digite sua senha"
                                    className="h-12"
                                    autoComplete="current-password"
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading}
                                size="lg"
                                className="w-full h-12 gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        Entrando...
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="h-5 w-5" />
                                        Entrar
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <Toaster position="bottom-center" />
        </main>
    )
}
