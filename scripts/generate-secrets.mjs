import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";

const password = readFileSync(0, "utf8").replace(/\r?\n$/, "");
if (password.length < 16 || password.length > 256) {
  console.error(
    "Provide an administrator password of 16–256 characters via stdin.",
  );
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 32, {
  N: 32768,
  r: 8,
  p: 3,
  maxmem: 64 * 1024 * 1024,
});

console.log(
  `ADMIN_PASSWORD_HASH=scrypt:${salt.toString("base64url")}:${hash.toString("base64url")}`,
);
console.log(`AUTH_SECRET=${randomBytes(32).toString("base64url")}`);
console.log(`DRAW_TOKEN_KEY=${randomBytes(32).toString("base64url")}`);
