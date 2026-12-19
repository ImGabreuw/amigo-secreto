import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";

import { createDraw } from "@/lib/draw";
import { drawSchema } from "@/lib/schemas";
import { createAssignments } from "@/lib/shuffle";
import { decryptDrawToken, encryptDrawToken } from "@/lib/token";

const names = ["Alice", "Bob", "Charlie", "Diana", "Evan"];
const giftRule = "A gift up to 100 BRL";

describe("draw input", () => {
  it("normalizes and trims names", () => {
    const result = drawSchema.parse({
      participantNames: [" Alice ", "Bob", "Charlie"],
      giftRule: "  Gift  ",
    });
    expect(result.participantNames).toEqual(["Alice", "Bob", "Charlie"]);
    expect(result.giftRule).toBe("Gift");
  });

  it.each([
    ["Alice", "Bob"],
    ["Alice", "Bob", "alice"],
    ["Alice", "Bob", " Alice "],
    ["Jose\u0301", "Bob", "José"],
    ["Alice", "Bob", ""],
    ["Alice", "Bob", "x".repeat(61)],
    Array.from({ length: 101 }, (_, index) => `Participant ${index}`),
  ])("rejects invalid participant lists", (...input) => {
    expect(
      drawSchema.safeParse({ participantNames: input, giftRule }).success,
    ).toBe(false);
  });

  it("rejects an empty gift rule and malformed input", () => {
    expect(
      drawSchema.safeParse({ participantNames: names, giftRule: " " }).success,
    ).toBe(false);
    expect(
      drawSchema.safeParse({ participantNames: "Alice", giftRule }).success,
    ).toBe(false);
    expect(
      drawSchema.safeParse({
        participantNames: names,
        giftRule: "x".repeat(301),
      }).success,
    ).toBe(false);
  });
});

describe("single-cycle shuffle", () => {
  it("assigns everyone exactly once without self-assignment", () => {
    for (let round = 0; round < 200; round++) {
      const assignments = createAssignments(names);
      expect(assignments.size).toBe(names.length);
      expect(new Set(assignments.values())).toEqual(new Set(names));

      const visited = new Set<string>();
      let current = names[0];
      for (let step = 0; step < names.length; step++) {
        expect(visited.has(current)).toBe(false);
        visited.add(current);
        const next = assignments.get(current)!;
        expect(next).not.toBe(current);
        current = next;
      }
      expect(current).toBe(names[0]);
      expect(visited.size).toBe(names.length);
    }
  });

  it("fails fast for invalid preconditions", () => {
    expect(() => createAssignments(["A", "B"])).toThrow();
    expect(() => createAssignments(["A", "A", "C"])).toThrow();
  });
});

describe("participant links", () => {
  const key = randomBytes(32);
  const payload = {
    version: 1 as const,
    participant: "Alice",
    drawnParticipant: "Bob",
    giftRule,
  };

  it("encrypts only one assignment per link", async () => {
    const links = await createDraw({ participantNames: names, giftRule }, key);
    expect(links.map((link) => link.name)).toEqual(names);
    for (const link of links) {
      expect(Object.keys(link).sort()).toEqual(["name", "token"]);
      const revealed = await decryptDrawToken(link.token, key);
      expect(revealed.participant).toBe(link.name);
      expect(revealed.drawnParticipant).not.toBe(link.name);
      expect(revealed.giftRule).toBe(giftRule);
      expect(Object.keys(revealed).sort()).toEqual([
        "drawnParticipant",
        "giftRule",
        "participant",
        "version",
      ]);
    }
    const revealed = await Promise.all(
      links.map((link) => decryptDrawToken(link.token, key)),
    );
    expect(new Set(revealed.map((entry) => entry.drawnParticipant))).toEqual(
      new Set(names),
    );
  });

  it("uses a different authenticated ciphertext for each encryption", async () => {
    const first = await encryptDrawToken(payload, key);
    const second = await encryptDrawToken(payload, key);
    expect(first).not.toBe(second);
    expect(await decryptDrawToken(first, key)).toEqual(payload);
    expect(first.split(".")).toHaveLength(5);
  });

  it("rejects a modified ciphertext, wrong key, invalid token, and self-assignment", async () => {
    const token = await encryptDrawToken(payload, key);
    const parts = token.split(".");
    parts[3] = (parts[3][0] === "A" ? "B" : "A") + parts[3].slice(1);
    await expect(decryptDrawToken(parts.join("."), key)).rejects.toThrow();
    await expect(decryptDrawToken(token, randomBytes(32))).rejects.toThrow();
    await expect(decryptDrawToken("invalid", key)).rejects.toThrow();

    const invalid = await encryptDrawToken(
      { ...payload, drawnParticipant: payload.participant },
      key,
    );
    await expect(decryptDrawToken(invalid, key)).rejects.toThrow();
  });

  it("fits the URL token limit with the maximum Unicode payload", async () => {
    const token = await encryptDrawToken(
      {
        version: 1,
        participant: "界".repeat(60),
        drawnParticipant: "名".repeat(60),
        giftRule: "🎁".repeat(150),
      },
      key,
    );
    expect(token.length).toBeLessThanOrEqual(4096);
    expect(await decryptDrawToken(token, key)).toMatchObject({
      participant: "界".repeat(60),
    });
  });
});
