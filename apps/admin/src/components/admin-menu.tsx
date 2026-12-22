"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Building2, CalendarDays, MapPin, BarChart3 } from "lucide-react";

const sections = [
  { href: "/", label: "Visão geral", Icon: LayoutDashboard },
  { href: "/parceiros", label: "Parceiros", Icon: Building2, also: "/anuncios" },
  { href: "/reservas", label: "Reservas", Icon: CalendarDays },
  { href: "/locais", label: "Locais", Icon: MapPin },
  { href: "/estatisticas", label: "Estatísticas", Icon: BarChart3 },
];

function PendingMark() {
  const { pending } = useLinkStatus();
  return <span className={`admin-menu-pending${pending ? " is-pending" : ""}`} aria-hidden="true" />;
}

export function AdminMenu() {
  const pathname = usePathname();
  if (!pathname || pathname === "/login" || pathname === "/sem-acesso" || pathname.startsWith("/auth/")) return null;

  return <nav className="admin-menu" aria-label="Administração IBIZA">
    <div className="shell admin-menu-inner">
      {sections.map(({ href, label, Icon, also }) => <Link href={href} key={href} aria-current={pathname === href || pathname === also ? "page" : undefined}>
        <Icon size={18} aria-hidden="true" />
        <span>{label}</span>
        <PendingMark />
      </Link>)}
    </div>
  </nav>;
}
