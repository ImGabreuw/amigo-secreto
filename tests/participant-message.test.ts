import { describe, expect, it } from "vitest";

import { createParticipantMessage } from "@/lib/participant-message";

describe("participant message", () => {
  it("uses a warm greeting, one personal link and a reminder to keep it private", () => {
    const message = createParticipantMessage(
      { name: " João ", token: "test-only-token" },
      "https://example.test",
    );

    expect(message).toBe(
      "Olá, JOÃO! 🎁\n\nChegou a hora do amigo secreto! Descubra quem você tirou:\n\nhttps://example.test/reveal#test-only-token\n\nEste link é só seu. Guarde a surpresa!",
    );
  });
});
