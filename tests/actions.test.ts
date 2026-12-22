import { randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { isAdmin, getSecretKey } = vi.hoisted(() => ({
  isAdmin: vi.fn(),
  getSecretKey: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ isAdmin, deleteSession: vi.fn() }));
vi.mock("@/lib/env", () => ({ getSecretKey }));

import { generateDraw } from "@/app/admin/actions";

describe("draw action authorization and input validation", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getSecretKey.mockReturnValue(randomBytes(32));
  });

  function form(names: string, giftRule = "Gift rule") {
    const data = new FormData();
    data.set("participantNames", names);
    data.set("giftRule", giftRule);
    return data;
  }

  it("does not generate links without an administrator session", async () => {
    isAdmin.mockResolvedValue(false);
    const result = await generateDraw({ status: "idle" }, form("A\nB\nC"));
    expect(result.status).toBe("error");
    expect(getSecretKey).not.toHaveBeenCalled();
  });

  it.each([
    ["A\nB\na", "Gift rule"],
    ["Ana\nBruno\n Ana ", "Gift rule"],
    ["Ana Maria\nBruno\nAna\u00a0  Maria", "Gift rule"],
    ["Ana\nBruno\nCami\u200bla", "Gift rule"],
    ["Ana\nBruno\n ", "Gift rule"],
    ["Ana\nBruno\n" + "x".repeat(61), "Gift rule"],
    [
      Array.from({ length: 101 }, (_, index) => `Participant ${index}`).join(
        "\n",
      ),
      "Gift rule",
    ],
    ["A\nB\nC", " "],
    ["A\nB\nC", "x".repeat(301)],
    [" ".repeat(8001), "Gift rule"],
  ])(
    "rejects invalid input from an authenticated request before accessing the key",
    async (names, giftRule) => {
      isAdmin.mockResolvedValue(true);
      expect(
        await generateDraw({ status: "idle" }, form(names, giftRule)),
      ).toEqual({
        status: "error",
        message:
          "Informe de 3 a 100 nomes diferentes (até 60 caracteres) e uma regra de até 300 caracteres.",
      });
      expect(getSecretKey).not.toHaveBeenCalled();
    },
  );

  it("rejects a missing or non-text field", async () => {
    isAdmin.mockResolvedValue(true);
    const data = form("Ana\nBruno\nCamila");
    data.set("participantNames", new Blob(["Ana\nBruno\nCamila"]));
    expect((await generateDraw({ status: "idle" }, data)).status).toBe("error");
    data.delete("participantNames");
    expect((await generateDraw({ status: "idle" }, data)).status).toBe("error");
    expect(getSecretKey).not.toHaveBeenCalled();
  });

  it("creates links for a validated authenticated request", async () => {
    isAdmin.mockResolvedValue(true);
    const result = await generateDraw(
      { status: "idle" },
      form("  Alice  \r\nBob\n\n Charlie ", "  Gift rule  "),
    );
    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(
        result.participants.map((participant) => participant.name),
      ).toEqual(["Alice", "Bob", "Charlie"]);
    }
  });
});
