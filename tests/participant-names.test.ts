import { describe, expect, it } from "vitest";

import {
  formatParticipantName,
  hasUniqueParticipantNames,
  normalizeParticipantName,
  splitParticipantNames,
} from "@/lib/participant-names";

describe("participant names", () => {
  it.each([
    ["Ana", "ANA"],
    ["  Ana  ", "ANA"],
    [" Ana\u00a0  Maria ", "ANA MARIA"],
    ["bRUNo", "BRUNO"],
    ["João da Silva", "JOÃO DA SILVA"],
    ["Jose\u0301", "JOSÉ"],
    ["Straße", "STRASSE"],
  ])("formats %s as %s", (name, expected) => {
    expect(formatParticipantName(name)).toBe(expected);
  });

  it("normalizes whitespace and Unicode without changing case or accents", () => {
    expect(normalizeParticipantName("  Jose\u0301\u00a0  Silva  ")).toBe(
      "José Silva",
    );
  });

  it("splits pasted lines and keeps duplicate names for validation", () => {
    expect(
      splitParticipantNames("  Ana \r\n\n   \rBruno\u2028 Ana \u2029Camila\n"),
    ).toEqual(["Ana", "Bruno", "Ana", "Camila"]);
  });

  it("accepts different names regardless of letter case", () => {
    expect(hasUniqueParticipantNames(["aNA", "Bruno", "JOÃO"])).toBe(true);
  });

  it("rejects case differences and names with identical uppercase forms", () => {
    expect(hasUniqueParticipantNames(["Ana", "ANA"])).toBe(false);
    expect(hasUniqueParticipantNames(["Ana", " Ana "])).toBe(false);
    expect(hasUniqueParticipantNames(["Ana Maria", "Ana\u00a0  Maria"])).toBe(
      false,
    );
    expect(hasUniqueParticipantNames(["José", "Jose\u0301"])).toBe(false);
    expect(hasUniqueParticipantNames(["Straße", "STRASSE"])).toBe(false);
    expect(hasUniqueParticipantNames(["ẞ", "ß"])).toBe(false);
  });
});
