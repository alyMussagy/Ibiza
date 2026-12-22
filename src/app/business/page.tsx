import Link from "next/link";
import {
  Building2,
  ShieldCheck,
  LayoutDashboard,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
export const metadata = {
  title: "Para parceiros",
  description: "Apresenta o teu alojamento, evento, restaurante ou experiência em Inhambane e recebe pedidos de reserva.",
  alternates: { canonical: "/business" },
};
export default function Business() {
  return (
    <main id="main" className="shell category-page">
      <span className="eyebrow coral">IBIZA BUSINESS</span>
      <h1>Recebe pedidos de reserva de quem visita Inhambane.</h1>
      <p className="lead">
        Publica o teu alojamento, evento, restaurante ou experiência, define as
        datas e as vagas, e confirma ou recusa cada pedido.
      </p>
      <div className="info-grid">
        {[
          [
            Building2,
            "O teu espaço no IBIZA",
            "Anúncios com descrição, preço de referência e até 8 fotografias.",
          ],
          [
            ShieldCheck,
            "Parceiros verificados",
            "A equipa IBIZA revê cada candidatura e cada anúncio antes de ficar visível.",
          ],
          [
            LayoutDashboard,
            "Tudo no mesmo lugar",
            "Anúncios, disponibilidade e reservas, numa área privada.",
          ],
        ].map(([Icon, title, copy]) => {
          const I = Icon as typeof Building2;
          return (
            <article key={String(title)}>
              <I />
              <h2>{String(title)}</h2>
              <p>{String(copy)}</p>
            </article>
          );
        })}
      </div>
      <h2>Como começar</h2>
      <ol>
        <li>Cria uma conta e confirma o teu email.</li>
        <li>Apresenta o teu negócio: tipo, localização, contacto e descrição.</li>
        <li>Depois de aprovado, publica anúncios e abre datas para reserva.</li>
      </ol>
      <p className="notice">
        O IBIZA não processa pagamentos online: o pedido de reserva não é uma
        cobrança.
      </p>
      <div className="account-links">
        <Button asChild>
          <Link href="/business/candidatura">
            <Building2 size={18} aria-hidden="true" />
            Apresentar o meu negócio
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/business/painel">
            <LayoutDashboard size={18} aria-hidden="true" />
            Já sou parceiro · Acompanhar candidatura
          </Link>
        </Button>
      </div>
    </main>
  );
}
