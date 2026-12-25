import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";

import { createDraw } from "@/lib/draw";
import { drawFormSchema, drawSchema } from "@/lib/schemas";
import { assertValidAssignments } from "@/lib/draw-assignments";
import { decryptDrawToken } from "@/lib/token";

const names = ["Alice", "Bob", "Charlie", "Diana", "Evan"];
const giftRule = "A gift up to 100 BRL";

describe("draw input", () => {
  it("normalizes and trims names", () => {
    const result = drawSchema.parse({
      participantNames: [" Alice  Silva ", "Bob", "Charlie"],
      giftRule: "  Gift  ",
    });
    expect(result.participantNames).toEqual(["Alice Silva", "Bob", "Charlie"]);
    expect(result.giftRule).toBe("Gift");
  });

  it.each([
    ["Alice", "Bob"],
    ["Alice", "Bob", "alice"],
    ["João", "Bob", "JOÃO"],
    ["Straße", "Bob", "STRASSE"],
    ["ẞ", "Bob", "ß"],
    ["Alice", "Bob", " Alice "],
    ["Alice", "Bob", "\u00a0Alice\u00a0"],
    ["Ana Maria", "Bob", "Ana   Maria"],
    ["Ana Maria", "Bob", "Ana\u00a0Maria"],
    ["Alice", "Bob", "Cami\u200bla"],
    ["Alice", "Bob", "\u034f"],
    ["Alice", "Bob", "Cami\ud800la"],
    ["Alice", "Bob", "Cami\tla"],
    ["Alice", "Bob", "Cami\u2028la"],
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

describe("draw form input", () => {
  it("trims pasted names and gift rule without dropping participants", () => {
    const result = drawFormSchema.parse({
      participantNames: "\n  Ana  Maria  \r\n  Bruno  \n\n Camila \n",
      giftRule: "  Gift rule  ",
    });
    expect(result.participantNames).toEqual(["Ana Maria", "Bruno", "Camila"]);
    expect(result.giftRule).toBe("Gift rule");
  });

  it.each([
    [" Ana \nBruno\nAna", "Gift rule"],
    ["Ana Maria\nBruno\nAna  Maria", "Gift rule"],
    ["Ana\nBruno\n ", "Gift rule"],
    ["Ana\nBruno\nCami\u200bla", "Gift rule"],
    ["Ana\nBruno\n" + "x".repeat(61), "Gift rule"],
    ["Ana\nBruno\nCamila", " "],
    ["Ana\nBruno\nCamila", "\u200b\u034f"],
    ["Ana\nBruno\nCamila", "Gift \ud800"],
    ["Ana\nBruno\nCamila", "x".repeat(301)],
    [" ".repeat(8001), "Gift rule"],
    [
      Array.from({ length: 101 }, (_, index) => `Participant ${index}`).join(
        "\n",
      ),
      "Gift rule",
    ],
  ])("rejects invalid raw form input", (participantNames, giftRule) => {
    expect(
      drawFormSchema.safeParse({ participantNames, giftRule }).success,
    ).toBe(false);
  });
});

describe("participant links", () => {
  const key = randomBytes(32);

  it("encrypts only one assignment per link", () => {
    const links = createDraw({ participantNames: names, giftRule }, key);
    expect(links.map((link) => link.name)).toEqual(names);
    for (const link of links) {
      expect(Object.keys(link).sort()).toEqual(["name", "token"]);
      const revealed = decryptDrawToken(link.token, key);
      expect(revealed.participant).toBe(link.name);
      expect(revealed.drawnParticipant).not.toBe(link.name);
      expect(revealed.giftRule).toBe(giftRule);
      expect(Object.keys(revealed).sort()).toEqual([
        "drawnParticipant",
        "giftRule",
        "participant",
      ]);
    }
    const revealed = links.map((link) => decryptDrawToken(link.token, key));
    expect(new Set(revealed.map((entry) => entry.drawnParticipant))).toEqual(
      new Set(names),
    );
    assertValidAssignments(
      names,
      new Map(
        revealed.map(({ participant, drawnParticipant }) => [
          participant,
          drawnParticipant,
        ]),
      ),
    );
  });

  it("creates valid compact links for all 100 participants", () => {
    const participants = Array.from(
      { length: 100 },
      (_, index) => `Participant ${index}`,
    );
    const links = createDraw({ participantNames: participants, giftRule }, key);
    expect(links).toHaveLength(100);
    const revealed = links.map((link) => decryptDrawToken(link.token, key));
    assertValidAssignments(
      participants,
      new Map(
        revealed.map(({ participant, drawnParticipant }) => [
          participant,
          drawnParticipant,
        ]),
      ),
    );
  });
});
