import { describe, expect, it } from "vitest";

import {
  formatParticipantName,
  hasUniqueParticipantNames,
} from "@/lib/participant-names";

describe("participant names", () => {
  it.each([
    ["Ana", "ANA"],
    ["bRUNo", "BRUNO"],
    ["João da Silva", "JOÃO DA SILVA"],
    ["Jose\u0301", "JOSÉ"],
    ["Straße", "STRASSE"],
  ])("formats %s as %s", (name, expected) => {
    expect(formatParticipantName(name)).toBe(expected);
  });

  it("accepts different names regardless of letter case", () => {
    expect(hasUniqueParticipantNames(["aNA", "Bruno", "JOÃO"])).toBe(true);
  });

  it("rejects case differences and names with identical uppercase forms", () => {
    expect(hasUniqueParticipantNames(["Ana", "ANA"])).toBe(false);
    expect(hasUniqueParticipantNames(["José", "Jose\u0301"])).toBe(false);
    expect(hasUniqueParticipantNames(["Straße", "STRASSE"])).toBe(false);
    expect(hasUniqueParticipantNames(["ẞ", "ß"])).toBe(false);
  });
});
