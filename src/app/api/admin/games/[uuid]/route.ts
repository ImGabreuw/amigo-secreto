import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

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

        // Return full game details including participant codes
        return NextResponse.json({
            id: game.id,
            createdAt: game.createdAt,
            giftRule: game.giftRule,
            participants: game.participants.map((p: { id: string; name: string; code: string; drewName: string }) => ({
                id: p.id,
                name: p.name,
                code: p.code,
                drewName: p.drewName,
            })),
        })
    } catch (error) {
        console.error("Error fetching game for admin:", error)
        return NextResponse.json(
            { error: "Erro ao buscar o jogo" },
            { status: 500 }
        )
    }
}

interface UpdateGameInput {
    giftRule: string
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ uuid: string }> }
) {
    try {
        const { uuid } = await params
        const body = (await request.json()) as UpdateGameInput

        if (!body.giftRule?.trim()) {
            return NextResponse.json(
                { error: "A regra do presente é obrigatória" },
                { status: 400 }
            )
        }

        const game = await prisma.game.update({
            where: { id: uuid },
            data: { giftRule: body.giftRule.trim() },
        })

        return NextResponse.json({
            id: game.id,
            giftRule: game.giftRule,
        })
    } catch (error) {
        console.error("Error updating game:", error)
        return NextResponse.json(
            { error: "Erro ao atualizar o jogo" },
            { status: 500 }
        )
    }
}
