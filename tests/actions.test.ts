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

  it("rejects duplicate names and an empty rule even for an administrator", async () => {
    isAdmin.mockResolvedValue(true);
    expect(
      (await generateDraw({ status: "idle" }, form("A\nB\na"))).status,
    ).toBe("error");
    expect(
      (await generateDraw({ status: "idle" }, form("A\nB\nC", " "))).status,
    ).toBe("error");
    expect(getSecretKey).not.toHaveBeenCalled();
  });

  it("creates links for a validated authenticated request", async () => {
    isAdmin.mockResolvedValue(true);
    const result = await generateDraw(
      { status: "idle" },
      form("Alice\nBob\nCharlie"),
    );
    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(
        result.participants.map((participant) => participant.name),
      ).toEqual(["Alice", "Bob", "Charlie"]);
    }
  });
});
