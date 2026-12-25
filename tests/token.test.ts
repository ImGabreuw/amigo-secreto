import { createCipheriv, hkdfSync, randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";

import { encryptedTokenSchema } from "@/lib/schemas";
import { decryptDrawToken, encryptDrawToken } from "@/lib/token";

const key = randomBytes(32);
const payload = {
  participant: "ANA",
  drawnParticipant: "GABRIEL",
  giftRule: "Presente de até R$ 100.",
};

// Construct a correctly authenticated token with arbitrary plaintext.
// This makes the decoder's validation tests independent of the encoder.
function encryptFixture(plaintext: string | Buffer, aadVersion = 2): string {
  const version = Buffer.from([2]);
  const iv = randomBytes(12);
  const derivedKey = Buffer.from(
    hkdfSync("sha256", key, "", "secret-santa:draw-token:v2", 32),
  );
  const cipher = createCipheriv("aes-256-gcm", derivedKey, iv, {
    authTagLength: 16,
  });
  cipher.setAAD(Buffer.from([aadVersion]));
  const ciphertext = Buffer.concat([
    cipher.update(Buffer.from(plaintext)),
    cipher.final(),
  ]);
  return Buffer.concat([version, iv, cipher.getAuthTag(), ciphertext]).toString(
    "base64url",
  );
}

describe("binary draw tokens", () => {
  it("encodes the example in exactly 98 URL-safe characters", () => {
    const token = encryptDrawToken(payload, key);
    const bytes = Buffer.from(token, "base64url");
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(token).toHaveLength(98);
    expect(bytes).toHaveLength(73);
    expect(bytes[0]).toBe(2);
    expect(decryptDrawToken(token, key)).toEqual(payload);
  });

  it("uses a fresh 96-bit IV and ciphertext for each encryption", () => {
    const first = encryptDrawToken(payload, key);
    const second = encryptDrawToken(payload, key);
    expect(first).not.toBe(second);
    expect(Buffer.from(first, "base64url").subarray(1, 13)).not.toEqual(
      Buffer.from(second, "base64url").subarray(1, 13),
    );
    expect(Buffer.from(first, "base64url").subarray(29)).not.toEqual(
      Buffer.from(second, "base64url").subarray(29),
    );
    expect(decryptDrawToken(second, key)).toEqual(payload);
  });

  it("decodes independently encrypted data and authenticates the version", () => {
    const plaintext = JSON.stringify(Object.values(payload));
    expect(decryptDrawToken(encryptFixture(plaintext), key)).toEqual(payload);
    expect(() => decryptDrawToken(encryptFixture(plaintext, 1), key)).toThrow();
  });

  it.each([
    ["version", 0],
    ["IV", 1],
    ["authentication tag", 13],
    ["ciphertext", 29],
  ])("rejects a modified %s", (_field, offset) => {
    const bytes = Buffer.from(encryptDrawToken(payload, key), "base64url");
    bytes[offset] ^= 1;
    expect(() => decryptDrawToken(bytes.toString("base64url"), key)).toThrow();
  });

  it("rejects the wrong key and invalid key lengths", () => {
    const token = encryptDrawToken(payload, key);
    expect(() => decryptDrawToken(token, randomBytes(32))).toThrow();
    for (const length of [0, 16, 31, 33]) {
      expect(() => decryptDrawToken(token, Buffer.alloc(length))).toThrow();
      expect(() => encryptDrawToken(payload, Buffer.alloc(length))).toThrow();
    }
  });

  it("rejects truncated, extended, noncanonical and malformed encodings", () => {
    const token = encryptDrawToken(payload, key);
    // A 73-byte token has only two significant bits in the last character.
    const alphabet =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const alternateTail = alphabet[alphabet.indexOf(token.at(-1)!) + 1];
    const noncanonical = token.slice(0, -1) + alternateTail;
    expect(Buffer.from(noncanonical, "base64url")).toEqual(
      Buffer.from(token, "base64url"),
    );
    const invalidTokens = [
      "",
      "invalid",
      token.slice(0, -2),
      token + "AA",
      token + "=",
      token + "\n",
      token.slice(0, -1) + "+",
      noncanonical,
      "eyJhbGciOiJkaXIifQ..aW5pdGlhbGl6YXRpb24.Y2lwaGVydGV4dA.YXV0aGVudGljYXRpb24",
      "A".repeat(2933),
    ];
    for (const invalid of invalidTokens) {
      expect(() => decryptDrawToken(invalid, key)).toThrow();
    }
  });

  it.each([
    ["ANA", "ANA", "Gift rule"],
    [" ANA ", "ana", "Gift rule"],
    ["Straße", "STRASSE", "Gift rule"],
    ["ANA", "B\u200bOB", "Gift rule"],
    ["A".repeat(61), "BOB", "Gift rule"],
    ["ANA", "BOB", " "],
    ["ANA", "BOB", "x".repeat(301)],
    ["ANA", "BOB", "\ud800"],
  ])(
    "rejects invalid assignments before encryption",
    (participant, drawnParticipant, giftRule) => {
      expect(() =>
        encryptDrawToken({ participant, drawnParticipant, giftRule }, key),
      ).toThrow();
    },
  );

  it.each([
    '["ANA","ana","Gift rule"]',
    '["ANA","BOB",""]',
    '["ANA","BOB","Gift rule","extra"]',
    '["ANA","BOB"]',
    '["ANA",42,"Gift rule"]',
    '{"participant":"ANA","drawnParticipant":"BOB","giftRule":"Gift rule"}',
    "not JSON",
  ])(
    "rejects authenticated plaintext that violates the payload schema",
    (plaintext) => {
      expect(() => decryptDrawToken(encryptFixture(plaintext), key)).toThrow();
    },
  );

  it("rejects authenticated invalid UTF-8 instead of replacing bytes", () => {
    const plaintext = Buffer.concat([
      Buffer.from('["ANA","BOB","Gift '),
      Buffer.from([0xff]),
      Buffer.from('"]'),
    ]);
    expect(() => decryptDrawToken(encryptFixture(plaintext), key)).toThrow();
  });

  it.each([
    { participant: "A", drawnParticipant: "B", giftRule: "G" },
    {
      participant: "界".repeat(60),
      drawnParticipant: "名".repeat(60),
      giftRule: "🎁".repeat(150),
    },
    {
      participant: "界".repeat(60),
      drawnParticipant: "名".repeat(60),
      giftRule: "G" + "\u0000".repeat(299),
    },
    {
      participant: 'A"\\'.repeat(20),
      drawnParticipant: "BOB",
      giftRule: 'Gift with "quotes" and a backslash \\',
    },
  ])("round-trips Unicode and escaped data within the URL bounds", (input) => {
    const token = encryptDrawToken(input, key);
    expect(encryptedTokenSchema.safeParse(token).success).toBe(true);
    expect(token.length).toBeGreaterThanOrEqual(56);
    expect(token.length).toBeLessThanOrEqual(2932);
    expect(decryptDrawToken(token, key)).toEqual(input);
  });
});
