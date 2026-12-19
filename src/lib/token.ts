import { EncryptJWT, jwtDecrypt } from "jose";

import {
  drawTokenSchema,
  encryptedTokenSchema,
  type DrawTokenPayload,
} from "./schemas";

const issuer = "secret-santa";
const audience = "draw-participant";
const tokenType = "draw+jwt";

export async function encryptDrawToken(
  payload: DrawTokenPayload,
  key: Uint8Array,
) {
  return new EncryptJWT(drawTokenSchema.parse(payload))
    .setProtectedHeader({ alg: "dir", enc: "A256GCM", typ: tokenType })
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .encrypt(key);
}

export async function decryptDrawToken(token: string, key: Uint8Array) {
  const { payload } = await jwtDecrypt(encryptedTokenSchema.parse(token), key, {
    issuer,
    audience,
    typ: tokenType,
    keyManagementAlgorithms: ["dir"],
    contentEncryptionAlgorithms: ["A256GCM"],
    requiredClaims: ["iat"],
  });

  const result = drawTokenSchema.parse(payload);
  if (result.participant === result.drawnParticipant) {
    throw new Error("Invalid assignment.");
  }
  return result;
}
