import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import type { RevealInput } from "@/lib/types"

export async function POST(
    request: Request,
    { params }: { params: Promise<{ uuid: string }> }
) {
    try {
        const { uuid } = await params
        const body = (await request.json()) as RevealInput

        if (!body.name || !body.code) {
            return NextResponse.json(
                { error: "Nome e código são obrigatórios" },
                { status: 400 }
            )
        }

        const game = await prisma.game.findUnique({
            where: { id: uuid },
            include: { participants: true },
        })

        if (!game) {
            return NextResponse.json(
                { error: "Jogo não encontrado" },
                { status: 404 }
            )
        }

        const participant = game.participants.find(
            (p: { name: string; code: string; drewName: string }) => p.name === body.name && p.code === body.code
        )

        if (!participant) {
            return NextResponse.json(
                { error: "Código incorreto" },
                { status: 401 }
            )
        }

        return NextResponse.json({
            drewName: participant.drewName,
            giftRule: game.giftRule,
        })
    } catch (error) {
        console.error("Error revealing draw:", error)
        return NextResponse.json(
            { error: "Erro ao revelar o sorteio" },
            { status: 500 }
        )
    }
}
