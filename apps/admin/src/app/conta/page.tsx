import { requireAdmin } from "@admin/lib/auth";
import { PasswordForm } from "@admin/components/password-form";

export const metadata = { title: "Minha conta" };
export const dynamic = "force-dynamic";

export default async function Account() {
  const { user } = await requireAdmin("/conta");
  const publicUrl = process.env.NEXT_PUBLIC_APP_URL || "https://ibiza-mz.vercel.app";
  return (
    <main id="main" className="shell category-page">
      <span className="eyebrow coral">ACESSO</span>
      <h1>Minha conta.</h1>
      <p className="lead">Sessão iniciada como {user.email}.</p>
      <section className="account-card">
        <h2>Mudar palavra-passe</h2>
        <PasswordForm />
        <p>
          Não sabes a actual, ou entras só com o Google?{" "}
          <a className="text-link" href={`${publicUrl}/recuperar-conta`} target="_blank" rel="noreferrer">
            Define uma nova por email
          </a>
          .
        </p>
      </section>
    </main>
  );
}
