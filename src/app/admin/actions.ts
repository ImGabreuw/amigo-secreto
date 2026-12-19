"use server";

import { redirect } from "next/navigation";

import { deleteSession, isAdmin } from "@/lib/auth";
import { createDraw, type ParticipantLink } from "@/lib/draw";
import { getSecretKey } from "@/lib/env";
import { drawSchema } from "@/lib/schemas";

export type CreateDrawState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; participants: ParticipantLink[] };

export async function generateDraw(
  _previousState: CreateDrawState,
  formData: FormData,
): Promise<CreateDrawState> {
  if (!(await isAdmin())) {
    return { status: "error", message: "Sua sessão expirou. Entre novamente." };
  }

  if (!(formData instanceof FormData)) {
    return { status: "error", message: "Dados inválidos. Confira os campos." };
  }

  const names = formData.get("participantNames");
  const giftRule = formData.get("giftRule");
  if (
    typeof names !== "string" ||
    names.length > 8000 ||
    typeof giftRule !== "string"
  ) {
    return { status: "error", message: "Dados inválidos. Confira os campos." };
  }

  const input = drawSchema.safeParse({
    participantNames: names
      .split(/\r?\n/)
      .map((name) => name.trim())
      .filter(Boolean),
    giftRule,
  });
  if (!input.success) {
    return {
      status: "error",
      message:
        "Informe de 3 a 100 nomes diferentes (até 60 caracteres) e uma regra de até 300 caracteres.",
    };
  }

  try {
    const participants = await createDraw(
      input.data,
      getSecretKey("DRAW_TOKEN_KEY"),
    );
    return { status: "success", participants };
  } catch {
    return {
      status: "error",
      message: "Não foi possível gerar o sorteio. Tente novamente.",
    };
  }
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}
