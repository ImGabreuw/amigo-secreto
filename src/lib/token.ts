import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";
import { z } from "zod";

import {
  drawTokenSchema,
  encryptedTokenSchema,
  type DrawTokenPayload,
} from "./schemas";

const algorithm = "aes-256-gcm";
const version = Buffer.from([2]);
const ivLength = 12;
const tagLength = 16;
const context = "secret-santa:draw-token:v2";
const serializedPayloadSchema = z.tuple([z.string(), z.string(), z.string()]);

function deriveEncryptionKey(key: Uint8Array): Buffer {
  if (key.byteLength !== 32) {
    throw new Error("Invalid draw encryption key length.");
  }

  return Buffer.from(hkdfSync("sha256", key, "", context, 32));
}

export function encryptDrawToken(
  payload: DrawTokenPayload,
  key: Uint8Array,
): string {
  const { participant, drawnParticipant, giftRule } =
    drawTokenSchema.parse(payload);
  const plaintext = JSON.stringify([participant, drawnParticipant, giftRule]);
  const iv = randomBytes(ivLength);
  const cipher = createCipheriv(algorithm, deriveEncryptionKey(key), iv, {
    authTagLength: tagLength,
  });
  cipher.setAAD(version);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);

  // [version | IV | authentication tag | ciphertext]
  const token = Buffer.concat([
    version,
    iv,
    cipher.getAuthTag(),
    ciphertext,
  ]).toString("base64url");

  return encryptedTokenSchema.parse(token);
}

export function decryptDrawToken(
  token: string,
  key: Uint8Array,
): DrawTokenPayload {
  const bytes = Buffer.from(encryptedTokenSchema.parse(token), "base64url");
  if (bytes.toString("base64url") !== token || bytes[0] !== version[0]) {
    throw new Error("Invalid draw token format.");
  }

  const ivEnd = version.length + ivLength;
  const tagEnd = ivEnd + tagLength;
  const iv = bytes.subarray(version.length, ivEnd);
  const tag = bytes.subarray(ivEnd, tagEnd);
  const ciphertext = bytes.subarray(tagEnd);
  const decipher = createDecipheriv(algorithm, deriveEncryptionKey(key), iv, {
    authTagLength: tagLength,
  });
  decipher.setAAD(bytes.subarray(0, version.length));
  decipher.setAuthTag(tag);

  // Authenticate all bytes before decoding or parsing any plaintext.
  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  const json = new TextDecoder("utf-8", {
    fatal: true,
    ignoreBOM: true,
  }).decode(plaintext);
  const [participant, drawnParticipant, giftRule] =
    serializedPayloadSchema.parse(JSON.parse(json));

  return drawTokenSchema.parse({ participant, drawnParticipant, giftRule });
}
