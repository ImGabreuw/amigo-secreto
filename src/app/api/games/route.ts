import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { createHamiltonianShuffle, generateUniqueCodes } from "@/lib/shuffle"
import type { CreateGameInput, CreateGameResult } from "@/lib/types"

export async function GET() {
    try {
        const games = await prisma.game.findMany({
            include: { participants: true },
            orderBy: { createdAt: "desc" },
        })

        return NextResponse.json(games)
    } catch (error) {
        console.error("Error listing games:", error)
        return NextResponse.json(
            { error: "Erro ao listar os jogos" },
            { status: 500 }
        )
    }
}

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as CreateGameInput

        if (!body.giftRule || !body.participantNames || body.participantNames.length < 3) {
            return NextResponse.json(
                { error: "Precisa de pelo menos 3 participantes e uma regra de presente" },
                { status: 400 }
            )
        }

        // Check for duplicate names
        const uniqueNames = new Set(body.participantNames)
        if (uniqueNames.size !== body.participantNames.length) {
            return NextResponse.json(
                { error: "Nomes de participantes devem ser únicos" },
                { status: 400 }
            )
        }

        // Generate Hamiltonian cycle shuffle
        const assignments = createHamiltonianShuffle(body.participantNames)

        // Generate unique codes
        const codes = generateUniqueCodes(body.participantNames.length)

        // Build participants data with validation
        const participantsData = body.participantNames.map((name, index) => {
            const code = codes[index]
            const drewName = assignments.get(name)

            if (!code) {
                throw new Error(`Código não gerado para o participante: ${name}`)
            }
            if (!drewName) {
                throw new Error(`Sorteio não realizado para o participante: ${name}`)
            }

            return { name, code, drewName }
        })

        // Create game with participants
        const game = await prisma.game.create({
            data: {
                giftRule: body.giftRule,
                participants: {
                    create: participantsData,
                },
            },
            include: {
                participants: true,
            },
        })

        const result: CreateGameResult = {
            gameId: game.id,
            participants: game.participants.map((p: { name: string; code: string }) => ({
                name: p.name,
                code: p.code,
            })),
        }

        return NextResponse.json(result)
    } catch (error) {
        console.error("Error creating game:", error)
        return NextResponse.json(
            { error: "Erro ao criar o jogo" },
            { status: 500 }
        )
    }
}
