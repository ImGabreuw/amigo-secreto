import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import type { GamePublicInfo } from "@/lib/types"

export async function GET(
    request: Request,
    { params }: { params: Promise<{ uuid: string }> }
) {
    try {
        const { uuid } = await params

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

        const publicInfo: GamePublicInfo = {
            id: game.id,
            giftRule: game.giftRule,
            participantNames: game.participants.map((p: { name: string }) => p.name),
        }

        return NextResponse.json(publicInfo)
    } catch (error) {
        console.error("Error fetching game:", error)
        return NextResponse.json(
            { error: "Erro ao buscar o jogo" },
            { status: 500 }
        )
    }
}
