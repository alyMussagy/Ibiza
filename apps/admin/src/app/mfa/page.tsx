import { ShieldCheck } from "lucide-react";
import { AdminMfaForm } from "@admin/components/mfa-form";
import { adminNext, requireAdminAccount } from "@admin/lib/auth";

export const metadata = { title: "Segundo factor" };

export default async function MfaPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const destination = adminNext((await searchParams).next);
  const { supabase } = await requireAdminAccount(destination);
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw new Error("Não foi possível consultar o segundo factor.");
  const factorId = data.totp[0]?.id;
  return (
    <main id="main" className="admin-login-wrap">
      <div className="admin-login-copy">
        <span className="eyebrow coral">IBIZA · CENTRO DE OPERAÇÕES</span>
        <h1>Só mais um passo.</h1>
        <span className="admin-login-accent" aria-hidden="true" />
        <p>A administração exige um código da tua aplicação de autenticação.</p>
      </div>
      <section className="admin-login-card" aria-labelledby="mfa-title">
        <ShieldCheck size={28} color="#ed3153" aria-hidden="true" />
        <h2 id="mfa-title">{factorId ? "Confirmar identidade" : "Configurar segundo factor"}</h2>
        <p>{factorId ? "Escreve o código actual de 6 dígitos." : "Precisas de uma aplicação como Google Authenticator ou Microsoft Authenticator."}</p>
        <AdminMfaForm next={destination} factorId={factorId} />
      </section>
    </main>
  );
}
