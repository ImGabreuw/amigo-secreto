import { jwtVerify, SignJWT } from "jose";

export const sessionDuration = 60 * 60 * 24;
const issuer = "secret-santa";
const audience = "admin";

export async function signSession(key: Uint8Array) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject("admin")
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(`${sessionDuration}s`)
    .sign(key);
}

export async function verifySession(token: string, key: Uint8Array) {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer,
      audience,
      subject: "admin",
      typ: "JWT",
      requiredClaims: ["iat", "exp"],
      maxTokenAge: sessionDuration,
    });
    return payload.sub === "admin";
  } catch {
    return false;
  }
}
