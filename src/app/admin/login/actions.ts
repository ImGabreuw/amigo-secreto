"use server";

import { redirect } from "next/navigation";

import { createSession } from "@/lib/auth";
import { getAdminPasswordHash } from "@/lib/env";
import { verifyPassword } from "@/lib/password";
import { passwordSchema } from "@/lib/schemas";

export type LoginState = { error?: string };

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!(formData instanceof FormData))
    return { error: "Informe a senha de acesso." };
  const result = passwordSchema.safeParse(formData.get("password"));
  if (!result.success) return { error: "Informe a senha de acesso." };

  try {
    if (!(await verifyPassword(result.data, getAdminPasswordHash()))) {
      return { error: "Senha incorreta." };
    }
    await createSession();
  } catch {
    return { error: "Não foi possível entrar. Tente novamente mais tarde." };
  }

  redirect("/admin");
}
