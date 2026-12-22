import Link from "next/link";
import { Activity, ArrowUpRight, BarChart3, Building2, CalendarDays, Clock3, Store } from "lucide-react";
import { requireAdmin } from "@admin/lib/auth";
import { Button } from "@/components/ui/button";
import { formatPeriod } from "@/features/reservations/validation";
import { auditLabels } from "@/features/admin/filters";
import "./overview.css";

export const metadata = { title: "Centro de operações" };
export const dynamic = "force-dynamic";

const number = (value: number | null) => new Intl.NumberFormat("pt-MZ").format(value ?? 0);

export default async function AdminOverview() {
  const { supabase } = await requireAdmin("/");
  const now = new Date();
  const today = new Date(now.getTime() + 7200000).toISOString().slice(0, 10);
  const start = `${today}T00:00:00+02:00`;
  const end = new Date(Date.parse(start) + 86400000).toISOString();
  const [counts, audit] = await Promise.all([
    Promise.all([
      supabase.from("partner_applications").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("listings").select("id", { count: "exact", head: true }).eq("review_status", "pending"),
      supabase.from("reservations").select("id", { count: "exact", head: true }).eq("status", "pending").gt("expires_at", now.toISOString()),
      supabase.from("reservations").select("id", { count: "exact", head: true }).eq("status", "confirmed").gte("starts_at", start).lt("starts_at", end),
    ]),
    supabase.from("audit_logs").select("id,action,created_at").order("created_at", { ascending: false }).order("id", { ascending: false }).limit(7),
  ]);
  if (counts.some((result) => result.error) || audit.error)
    throw new Error("Não foi possível carregar a operação do IBIZA.");

  const queue = [
    { label: "Candidaturas por rever", value: counts[0].count, href: "/parceiros?estado=pending", Icon: Building2 },
    { label: "Anúncios por rever", value: counts[1].count, href: "/anuncios", Icon: Store },
    { label: "Pedidos por responder", value: counts[2].count, href: "/reservas?estado=pending", Icon: Clock3 },
    { label: "Reservas com início hoje", value: counts[3].count, href: `/reservas?estado=confirmed&de=${today}&ate=${today}`, Icon: CalendarDays },
  ];
  const activity = audit.data as { id: string; action: string; created_at: string }[] | null;

  return <main id="main" className="shell ops-dashboard">
    <header className="ops-intro"><div><span className="eyebrow coral">IBIZA · CENTRO DE OPERAÇÕES</span>
      <h1>O pulso da plataforma.</h1><p>Parceiros, reservas e descoberta do IBIZA numa leitura clara para decidir o próximo passo.</p></div>
      <span className="ops-live"><Activity size={16} aria-hidden="true" /> Actualizado ao abrir</span></header>

    <section className="ops-section" aria-labelledby="ops-now-title"><div className="ops-section-head"><div><span className="ops-kicker">AGORA</span><h2 id="ops-now-title">O que precisa de atenção</h2></div><span className="ops-muted">Horário de Moçambique</span></div>
      <div className="ops-queue">{queue.map(({ label, value, href, Icon }) => <Link href={href} className="ops-queue-card" key={label}>
        <span className="ops-card-icon"><Icon size={19} aria-hidden="true" /></span><strong>{number(value)}</strong><span>{label}</span><ArrowUpRight className="ops-card-arrow" size={19} aria-hidden="true" />
      </Link>)}</div></section>

    <div className="admin-more">
      <Button asChild variant="outline"><Link href="/estatisticas"><BarChart3 size={18} aria-hidden="true" />Ver estatísticas</Link></Button>
    </div>

    <section className="ops-panel ops-activity" aria-labelledby="ops-activity-title"><div className="ops-panel-head"><div><span className="ops-kicker">HISTÓRICO</span><h2 id="ops-activity-title">Actividade recente</h2></div><Link href="/auditoria">Ver auditoria <ArrowUpRight size={17} /></Link></div>
      {activity?.length ? <ol>{activity.map((item) => <li key={item.id}><span className="ops-activity-dot" /><strong>{auditLabels[item.action] ?? item.action}</strong><time dateTime={item.created_at}>{formatPeriod(item.created_at)}</time></li>)}</ol>
        : <p className="ops-empty">As primeiras decisões e pedidos aparecerão aqui.</p>}
    </section>
  </main>;
}
