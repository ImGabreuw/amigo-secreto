"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast, Toaster } from "react-hot-toast"
import { ModeToggle } from "@/components/mode-toggle"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Confetti } from "@/components/confetti"
import { Copy } from "lucide-react"

export default function Home() {
  const [participants, setParticipants] = useState<string[]>([])
  const [newParticipant, setNewParticipant] = useState("")
  const [result, setResult] = useState<[string, string][]>([])
  const [isShuffling, setIsShuffling] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  const addParticipant = () => {
    if (newParticipant && !participants.includes(newParticipant)) {
      setParticipants([...participants, newParticipant])
      setNewParticipant("")
      toast.success("Participante adicionado!")
    } else {
      toast.error("Nome inválido ou já existente!")
    }
  }

  const removeParticipant = (name: string) => {
    setParticipants(participants.filter(p => p !== name))
    toast.success("Participante removido!")
  }

  const shuffleParticipants = () => {
    if (participants.length < 3) {
      toast.error("São necessários pelo menos 3 participantes!")
      return
    }

    setIsShuffling(true)
    setTimeout(() => {
      const shuffled = [...participants].sort(() => Math.random() - 0.5)
      const result: [string, string][] = []

      for (let i = 0; i < shuffled.length; i++) {
        result.push([shuffled[i], shuffled[(i + 1) % shuffled.length]])
      }

      setResult(result)
      setIsShuffling(false)
      setShowConfetti(true)
      toast.success("Sorteio realizado com sucesso!")
      setTimeout(() => setShowConfetti(false), 5000)
    }, 1500)
  }

  const copyToClipboard = () => {
    const text = result.map(([giver, receiver]) => `${giver} -> ${receiver}`).join("\n")
    navigator.clipboard.writeText(text)
    toast.success("Resultado copiado para a área de transferência!")
  }

  const copyWhatsAppMessage = (giver: string, receiver: string) => {
    const message = `Olá ${giver}! No nosso Amigo Secreto, você tirou *${receiver}*. 

Lembre-se:
- Você deve escolher 2 presentes
- Opções de presentes: livro, caneta, chaveiro, chocolate, acessório de celular
- O valor do presente deve ser entre R$ 60 e R$ 90

Divirta-se escolhendo o presente!`

    navigator.clipboard.writeText(message)
    toast.success("Mensagem copiada para o WhatsApp!")
  }

  return (
    <main className="container mx-auto p-4 max-w-md">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Amigo Secreto</h1>
        <ModeToggle />
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex space-x-2">
            <Input
              type="text"
              value={newParticipant}
              onChange={(e) => setNewParticipant(e.target.value)}
              placeholder="Nome do participante"
              className="transition-all duration-300 focus:ring-2 focus:ring-primary"
            />
            <Button onClick={addParticipant} className="transition-all duration-300 hover:scale-105">Adicionar</Button>
          </div>
          <AnimatePresence>
            {participants.map((name) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="mb-2">
                  <CardContent className="p-2 flex justify-between items-center">
                    <span>{name}</span>
                    <Button variant="ghost" size="sm" onClick={() => removeParticipant(name)} className="text-destructive hover:bg-destructive/30">
                      Remover
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
          <Button 
            onClick={shuffleParticipants} 
            className="w-full transition-all duration-300 hover:scale-105"
            disabled={isShuffling}
          >
            {isShuffling ? "Sorteando..." : "Realizar Sorteio"}
          </Button>
          <AnimatePresence>
            {result.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-2"
              >
                <h2 className="text-2xl font-bold">Resultado:</h2>
                {result.map(([giver, receiver], index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.1 }}
                  >
                    <Card className="mb-2">
                      <CardContent className="p-2 flex justify-between items-center">
                        <span>{giver} -> {receiver}</span>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => copyWhatsAppMessage(giver, receiver)}
                          className="text-green-600 hover:bg-green-600/25"
                        >
                          <Copy />
                          Copiar Mensagem
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
                <Button onClick={copyToClipboard} className="w-full transition-all duration-300 hover:scale-105">Copiar Todos os Resultados</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
      <Toaster position="bottom-center" />
      {showConfetti && <Confetti />}
    </main>
  )
}

