"use server";

import { getSecretKey } from "@/lib/env";
import { encryptedTokenSchema } from "@/lib/schemas";
import { decryptDrawToken } from "@/lib/token";

export type RevealState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | {
      status: "success";
      participant: string;
      drawnParticipant: string;
      giftRule: string;
    };

export async function revealDraw(token: string): Promise<RevealState> {
  const parsed = encryptedTokenSchema.safeParse(token);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Link inválido. Peça um link válido ao organizador.",
    };
  }

  try {
    const { participant, drawnParticipant, giftRule } = await decryptDrawToken(
      parsed.data,
      getSecretKey("DRAW_TOKEN_KEY"),
    );
    return { status: "success", participant, drawnParticipant, giftRule };
  } catch {
    return {
      status: "error",
      message:
        "Não foi possível abrir este sorteio. Confira o link com o organizador.",
    };
  }
}
