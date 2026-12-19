import "server-only";

export function getSecretKey(name: "AUTH_SECRET" | "DRAW_TOKEN_KEY") {
  const value = process.env[name];
  if (!value || !/^[A-Za-z0-9_-]{43}$/.test(value)) {
    throw new Error(`Missing or invalid ${name} configuration.`);
  }

  const key = Buffer.from(value, "base64url");
  if (key.length !== 32) {
    throw new Error(`Invalid ${name} key length.`);
  }
  if (
    process.env.AUTH_SECRET &&
    process.env.AUTH_SECRET === process.env.DRAW_TOKEN_KEY
  ) {
    throw new Error("Session and draw encryption keys must be different.");
  }

  return key;
}

export function getAdminPasswordHash() {
  const value = process.env.ADMIN_PASSWORD_HASH;
  if (!value) {
    throw new Error("Missing ADMIN_PASSWORD_HASH configuration.");
  }
  return value;
}
