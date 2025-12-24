import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"

const SECRET = new TextEncoder().encode(
    process.env.AUTH_SECRET ?? "default-secret-change-me"
)

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Only protect /admin routes (except /admin/login)
    if (!pathname.startsWith("/admin") || pathname === "/admin/login") {
        return NextResponse.next()
    }

    const token = request.cookies.get("admin_session")?.value

    if (!token) {
        return NextResponse.redirect(new URL("/admin/login", request.url))
    }

    try {
        await jwtVerify(token, SECRET)
        return NextResponse.next()
    } catch {
        // Invalid or expired token
        return NextResponse.redirect(new URL("/admin/login", request.url))
    }
}

export const config = {
    matcher: ["/admin/:path*"],
}
