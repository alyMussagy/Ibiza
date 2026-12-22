import Link from "next/link";
import { Building2, Store } from "lucide-react";

export function PartnerTabs({ current }: { current: "/parceiros" | "/anuncios" }) {
  return (
    <nav className="admin-tabs" aria-label="Parceiros e anúncios">
      <Link href="/parceiros" aria-current={current === "/parceiros" ? "page" : undefined}>
        <Building2 size={16} aria-hidden="true" /> Negócios
      </Link>
      <Link href="/anuncios" aria-current={current === "/anuncios" ? "page" : undefined}>
        <Store size={16} aria-hidden="true" /> Anúncios por rever
      </Link>
    </nav>
  );
}
