"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, History, KeyRound, LogOut, UserRound } from "lucide-react";
import { signOutAdmin } from "@admin/lib/actions";

export function HeaderActions({ publicUrl }: { publicUrl: string }) {
  const pathname = usePathname();
  const publicPage = pathname === "/login" || pathname === "/sem-acesso";
  return (
    <div className="admin-app-header-actions">
      <a href={publicUrl} target="_blank" rel="noreferrer">Ver site <ArrowUpRight size={16} aria-hidden="true" /></a>
      {!publicPage && (
        // A chave fecha o menu quando se muda de página.
        <details className="admin-account" key={pathname}>
          <summary><UserRound size={16} aria-hidden="true" /> Conta <ChevronDown size={14} aria-hidden="true" /></summary>
          <div>
            <Link href="/conta"><KeyRound size={16} aria-hidden="true" /> Minha conta</Link>
            <Link href="/auditoria"><History size={16} aria-hidden="true" /> Auditoria</Link>
            <form action={signOutAdmin}><button type="submit" className="admin-app-logout"><LogOut size={16} aria-hidden="true" /> Sair</button></form>
          </div>
        </details>
      )}
    </div>
  );
}
