import { requireAdmin } from "@admin/lib/auth";
import { StatsView, type Traffic } from "@admin/components/stats-view";
import "../overview.css";
import "./stats.css";

export const metadata = { title: "Estatísticas" };
export const dynamic = "force-dynamic";

export default async function Statistics({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const { supabase } = await requireAdmin("/estatisticas");
  const { dias } = await searchParams;
  const days = dias === "7" || dias === "90" ? Number(dias) : 30;
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const [counts, trafficResult, funnelResult] = await Promise.all([
    Promise.all([
      supabase.from("organizations").select("id", { count: "exact", head: true }).eq("approval", "approved"),
      supabase.from("reservations").select("id", { count: "exact", head: true }).in("status", ["confirmed", "completed"]).gte("created_at", since),
      supabase.from("reservations").select("id", { count: "exact", head: true }).eq("status", "cancelled").gte("updated_at", since),
      supabase.from("listings").select("id", { count: "exact", head: true }).eq("status", "published"),
      supabase.from("partner_applications").select("id", { count: "exact", head: true }).gte("created_at", since),
      supabase.from("listings").select("id", { count: "exact", head: true }).eq("review_status", "pending"),
    ]),
    supabase.rpc("admin_traffic_summary", { period_days: days }),
    supabase.rpc("admin_funnel_summary", { period_days: days }),
  ]);
  if (counts.some((result) => result.error))
    throw new Error("Não foi possível carregar as estatísticas.");
  const [partners, confirmed, cancelled, published, applications, pending] = counts.map((result) => result.count);

  const traffic = trafficResult.error ? null : trafficResult.data as Traffic | null;
  const funnel = funnelResult.error ? null : funnelResult.data as Record<string, number> | null;
  return <StatsView days={days} traffic={traffic} funnel={funnel} totals={{ partners, confirmed, cancelled, published, applications, pending }} now={Date.now()} />;
}
