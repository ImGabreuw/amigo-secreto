import "server-only";

import { cookies } from "next/headers";

import { getSecretKey } from "./env";
import { sessionDuration, signSession, verifySession } from "./session";

const sessionCookie = "admin_session";

export async function isAdmin() {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return false;

  try {
    return await verifySession(token, getSecretKey("AUTH_SECRET"));
  } catch {
    return false;
  }
}

export async function createSession() {
  const token = await signSession(getSecretKey("AUTH_SECRET"));
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: sessionDuration,
    path: "/",
  });
}

export async function deleteSession() {
  (await cookies()).delete(sessionCookie);
}
