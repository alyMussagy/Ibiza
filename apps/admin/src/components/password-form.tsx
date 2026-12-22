"use client";
import { useActionState } from "react";
import { KeyRound, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { changeAdminPassword } from "@admin/lib/account-actions";

export function PasswordForm() {
  const [state, action, pending] = useActionState(changeAdminPassword, {});
  return (
    <form action={action} className="account-form">
      <label>Palavra-passe actual
        <input name="current" type="password" autoComplete="current-password" required maxLength={128} />
      </label>
      <label>Nova palavra-passe (mínimo 12 caracteres)
        <input name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} />
      </label>
      <label>Repetir a nova palavra-passe
        <input name="confirmation" type="password" autoComplete="new-password" required minLength={12} maxLength={128} />
      </label>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      {state.success && <p role="status" className="form-success">{state.success}</p>}
      <Button disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" /> : <KeyRound size={18} aria-hidden="true" />}
        {pending ? "A alterar…" : "Alterar palavra-passe"}
      </Button>
    </form>
  );
}
