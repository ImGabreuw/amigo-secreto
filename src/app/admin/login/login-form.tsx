"use client";

import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  const [showPassword, setShowPassword] = useState(false);
  const visibilityLabel = showPassword ? "Ocultar senha" : "Mostrar senha";

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field data-invalid={!!state.error}>
        <FieldLabel htmlFor="password">Senha</FieldLabel>
        <div className="flex items-center gap-2">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            enterKeyHint="go"
            maxLength={256}
            required
            aria-invalid={Boolean(state.error)}
            aria-describedby={state.error ? "login-error" : undefined}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={visibilityLabel}
            title={visibilityLabel}
            disabled={pending}
          >
            {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </Button>
        </div>
      </Field>
      {state.error && (
        <Alert variant="destructive" id="login-error">
          <AlertCircle aria-hidden />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" disabled={pending} size="lg">
        {pending && <Spinner aria-hidden />}
        {pending ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
