import { randomBytes } from "node:crypto";
import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "@/lib/password";
import { signSession, verifySession } from "@/lib/session";

describe("administrator authentication", () => {
  it("accepts only the correct password using the configured hash", async () => {
    const password = "test-only-not-a-real-password";
    const salt = randomBytes(16);
    const digest = await hashPassword(password, salt);
    const stored = `scrypt:${salt.toString("base64url")}:${digest.toString("base64url")}`;
    expect(await verifyPassword(password, stored)).toBe(true);
    expect(await verifyPassword("incorrect", stored)).toBe(false);
    await expect(verifyPassword(password, "invalid")).rejects.toThrow();
  });

  it("rejects tampered or incorrectly signed sessions", async () => {
    const key = randomBytes(32);
    const token = await signSession(key);
    expect(await verifySession(token, key)).toBe(true);
    expect(await verifySession(token, randomBytes(32))).toBe(false);
    expect(await verifySession(token + "x", key)).toBe(false);
  });

  it("rejects expired sessions and a valid signature with the wrong subject", async () => {
    const key = randomBytes(32);
    const expired = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setSubject("admin")
      .setIssuer("secret-santa")
      .setAudience("admin")
      .setIssuedAt(0)
      .setExpirationTime(1)
      .sign(key);
    const wrongSubject = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setSubject("participant")
      .setIssuer("secret-santa")
      .setAudience("admin")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(key);
    expect(await verifySession(expired, key)).toBe(false);
    expect(await verifySession(wrongSubject, key)).toBe(false);
  });
});
