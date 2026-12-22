"use client";
import { useActionState } from "react";
import { LoaderCircle, QrCode, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startMfaEnrolment, verifyMfa, type MfaState } from "@admin/lib/actions";

export function AdminMfaForm({ next, factorId }: { next: string; factorId?: string }) {
  const [setup, start, starting] = useActionState<MfaState>(startMfaEnrolment, {});
  const [state, verify, verifying] = useActionState(verifyMfa, {});
  const id = factorId ?? setup.enrolment?.factorId;

  if (!id)
    return (
      <form action={start} className="account-form">
        {setup.error && <p role="alert" className="form-error">{setup.error}</p>}
        <Button disabled={starting}>
          {starting ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" /> : <QrCode size={18} aria-hidden="true" />}
          {starting ? "A preparar…" : "Mostrar código QR"}
        </Button>
      </form>
    );

  return (
    <form action={verify} className="account-form">
      {setup.enrolment && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- QR gerado como data URL pelo Supabase */}
          <img src={setup.enrolment.qr} alt="Código QR para a aplicação de autenticação" width={200} height={200} />
          <p>Sem câmara? Introduz esta chave na aplicação: <code style={{ wordBreak: "break-all" }}>{setup.enrolment.secret}</code></p>
        </>
      )}
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="factorId" value={id} />
      <label>Código de 6 dígitos
        <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
      </label>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      <Button disabled={verifying}>
        {verifying ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" /> : <ShieldCheck size={18} aria-hidden="true" />}
        {verifying ? "A verificar…" : "Confirmar código"}
      </Button>
    </form>
  );
}
