import { scrypt, timingSafeEqual } from "node:crypto";
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 32, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function verifyPassword(password: string, storedHash: string) {
  const match = /^scrypt:([A-Za-z0-9_-]{22}):([A-Za-z0-9_-]{43})$/.exec(
    storedHash,
  );
  if (!match) {
    throw new Error("Invalid administrator password hash configuration.");
  }

  const salt = Buffer.from(match[1], "base64url");
  const expected = Buffer.from(match[2], "base64url");
  const actual = await hashPassword(password, salt);
  return timingSafeEqual(expected, actual);
}
