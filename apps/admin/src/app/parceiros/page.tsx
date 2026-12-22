import { redirect } from "next/navigation";
import Link from "next/link";
import { PartnerForm } from "@admin/components/partner-form";
import { PartnerTabs } from "@admin/components/partner-tabs";
import { PartnerStatusForm } from "@/components/forms/partner-status-form";
import { AdminPagination } from "@admin/components/navigation";
import { adminPage, adminHref } from "@/features/admin/filters";
import { Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { requireAdmin } from "@admin/lib/auth";
import { ReviewForm } from "@/components/forms/review-form";
import { statusLabels } from "@/features/partners/validation";
export const metadata = { title: "Aprovação de parceiros" };
export default async function PartnersAdmin({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string; estado?: string; novo?: string; criado?: string }>;
}) {
  const { supabase } = await requireAdmin("/parceiros");
  const p = await searchParams;
  const page = adminPage(p.pagina);
  const status = ["pending", "approved", "rejected", "suspended"].includes(
    p.estado ?? "",
  )
    ? p.estado!
    : "";
  let query = supabase
    .from("partner_applications")
    .select("id,organization_id,status,notes,created_at", { count: "exact" });
  if (status) query = query.eq("status", status);
  const {
    data: applications,
    error,
    count,
  } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * 20, page * 20 - 1);
  if (error?.code === "PGRST103" && page > 1) redirect("/parceiros");
  if (error) throw new Error("Não foi possível carregar candidaturas.");
  const ids = applications?.map((a) => a.organization_id) ?? [];
  const [orgResult, detailResult] = await Promise.all([
    ids.length
      ? supabase.from("organizations").select("id,name,approval").in("id", ids)
      : Promise.resolve({ data: [], error: null }),
    ids.length
      ? supabase.from("partner_details").select("*").in("organization_id", ids)
      : Promise.resolve({ data: [], error: null }),
  ]);
  const { data: orgs, error: orgError } = orgResult;
  const { data: details, error: detailsError } = detailResult;
  if (orgError || detailsError)
    throw new Error("Não foi possível carregar os negócios.");
  return (
    <main id="main" className="shell category-page">
      <span className="eyebrow coral">IBIZA ADMIN</span>
      <h1>Parceiros.</h1>
      <PartnerTabs current="/parceiros" />
      {p.criado === "1" && (
        <p role="status" className="form-success">Parceiro registado e aprovado.</p>
      )}
      {p.novo === "1" ? (
        <section className="account-card">
          <h2>Novo parceiro</h2>
          <PartnerForm />
          <Link href="/parceiros" className="text-link">Cancelar</Link>
        </section>
      ) : (
        <Button asChild>
          <Link href="/parceiros?novo=1">
            <UserPlus size={18} aria-hidden="true" />
            Adicionar parceiro
          </Link>
        </Button>
      )}
      <form method="get" action="/parceiros" className="offer-filters">
        <label>
          Estado da candidatura
          <FormSelect
            name="estado"
            label="Estado da candidatura"
            defaultValue={status}
            options={[
              { value: "", label: "Todos" },
              ...["pending", "approved", "rejected", "suspended"].map(
                (value) => ({ value, label: statusLabels[value] }),
              ),
            ]}
          />
        </label>
        <Button>
          <Search size={18} aria-hidden="true" />
          Filtrar candidaturas
        </Button>
      </form>
      <div className="admin-rows">
        {!applications?.length && (
          <p className="empty-state">
            Nenhuma candidatura encontrada para este filtro.
          </p>
        )}
        {applications?.map((a) => {
          const d = details?.find(
            (x) => x.organization_id === a.organization_id,
          );
          return (
            <details className="admin-row" key={a.id} open={a.status === "pending"}>
              <summary>
                <strong>
                  {orgs?.find((o) => o.id === a.organization_id)?.name ??
                    "Negócio"}
                </strong>
                <span className="admin-row-meta">
                  {d ? `${d.business_type} · ${d.location}` : ""}
                </span>
                <span className="status-badge">{statusLabels[a.status]}</span>
              </summary>
              <p>
                Estado actual do negócio:{" "}
                {
                  statusLabels[
                    orgs?.find((o) => o.id === a.organization_id)?.approval ??
                      "pending"
                  ]
                }
              </p>
              {d && (
                <>
                  <p>
                    {d.business_type} · {d.location}
                  </p>
                  <p>
                    {d.contact_email} · {d.phone}
                  </p>
                  <p>{d.description}</p>
                </>
              )}
              {["approved", "suspended"].includes(
                orgs?.find((o) => o.id === a.organization_id)?.approval ?? "",
              ) && (
                <PartnerStatusForm
                  id={a.organization_id}
                  active={
                    orgs?.find((o) => o.id === a.organization_id)?.approval ===
                    "approved"
                  }
                />
              )}
              {a.status === "pending" ? (
                <ReviewForm id={a.id} />
              ) : (
                <p>Justificação: {a.notes}</p>
              )}
            </details>
          );
        })}
      </div>
      <AdminPagination
        page={page}
        count={count ?? 0}
        href={(n) => adminHref("/parceiros", { estado: status }, n)}
      />
    </main>
  );
}
export const dynamic = "force-dynamic";

