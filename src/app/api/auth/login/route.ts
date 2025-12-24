import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { SignJWT } from "jose"

const SECRET = new TextEncoder().encode(
    process.env.AUTH_SECRET ?? "default-secret-change-me"
)

interface LoginInput {
    username: string
    password: string
}

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as LoginInput

        const adminUser = process.env.ADMIN_USER
        const adminPassword = process.env.ADMIN_PASSWORD

        if (!adminUser || !adminPassword) {
            console.error("ADMIN_USER or ADMIN_PASSWORD not configured")
            return NextResponse.json(
                { error: "Servidor não configurado corretamente" },
                { status: 500 }
            )
        }

        if (body.username !== adminUser || body.password !== adminPassword) {
            return NextResponse.json(
                { error: "Usuário ou senha inválidos" },
                { status: 401 }
            )
        }

        // Create JWT token
        const token = await new SignJWT({ user: adminUser })
            .setProtectedHeader({ alg: "HS256" })
            .setExpirationTime("24h")
            .sign(SECRET)

        // Set cookie
        const cookieStore = await cookies()
        cookieStore.set("admin_session", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24, // 24 hours
            path: "/",
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Login error:", error)
        return NextResponse.json(
            { error: "Erro ao fazer login" },
            { status: 500 }
        )
    }
}
