"use client";
import { useActionState, useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { changeAdminPassword } from "@admin/lib/account-actions";

function PasswordField({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const toggle = `${visible ? "Ocultar" : "Mostrar"}: ${label}`;
  return (
    <div className="password-field">
      <label htmlFor={id}>{label}</label>
      <span className="password-control">
        <input {...input} id={id} type={visible ? "text" : "password"} required maxLength={128} />
        <button type="button" className="password-toggle" onClick={() => setVisible(!visible)} aria-label={toggle} title={toggle}>
          {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
        </button>
      </span>
    </div>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changeAdminPassword, {});
  return (
    <form action={action} className="account-form">
      <PasswordField label="Palavra-passe actual" name="current" autoComplete="current-password" />
      <PasswordField label="Nova palavra-passe (mínimo 12 caracteres)" name="password" autoComplete="new-password" minLength={12} />
      <PasswordField label="Repetir a nova palavra-passe" name="confirmation" autoComplete="new-password" minLength={12} />
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      {state.success && <p role="status" className="form-success">{state.success}</p>}
      <Button disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" /> : <KeyRound size={18} aria-hidden="true" />}
        {pending ? "A alterar…" : "Alterar palavra-passe"}
      </Button>
    </form>
  );
}
