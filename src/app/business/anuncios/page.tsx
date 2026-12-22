import { ListingOperations } from "@/components/forms/listing-operations";
import { PhotoGallery } from "@/components/marketplace/photo-gallery";
import { PhotoUpload } from "@/components/forms/photo-upload";
import Link from "next/link";
import { Plus, ArrowLeft, Pencil, Store, CalendarPlus } from "lucide-react";
import { requireUser } from "@/features/auth/session";
import { ListingForm } from "@/components/forms/listing-form";
import { reviewLabels } from "@/features/listings/validation";
import { Button } from "@/components/ui/button";
export const metadata = { title: "Os meus anúncios" };
export default async function Listings({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string; novo?: string; guardado?: string }>;
}) {
  const { supabase, user } = await requireUser("/business/anuncios");
  const p = await searchParams;
  const { data: members, error: memberError } = await supabase
    .from("organization_members")
    .select("organization_id,role")
    .eq("profile_id", user.id);
  if (memberError) throw new Error("Não foi possível consultar os negócios.");
  const ids = (members ?? [])
    .filter((m) => m.role === "owner" || m.role === "manager")
    .map((m) => m.organization_id);
  const { data: orgs, error: orgError } = ids.length
    ? await supabase
        .from("organizations")
        .select("id,name")
        .in("id", ids)
        .eq("approval", "approved")
    : { data: [], error: null };
  const { data: items, error } = ids.length
    ? await supabase
        .from("listings")
        .select("*,listing_photos(id,alt,position)")
        .in("organization_id", ids)
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [], error: null };
  if (error || orgError)
    throw new Error("Não foi possível consultar os anúncios.");
  const editing = items?.find((i) => i.id === p.editar);
  const editor = p.novo === "1" || Boolean(editing);
  return (
    <main id="main" className="shell category-page">
      <span className="eyebrow coral">IBIZA BUSINESS</span>
      <h1>Os teus anúncios.</h1>
      <p className="lead">Prepara a tua oferta e envia-a à equipa IBIZA.</p>
      <div className="account-links">
        <Button asChild variant="outline">
          <Link href="/business/painel">
            <ArrowLeft size={18} />
            Área de parceiro
          </Link>
        </Button>
        {!!orgs?.length && (
          <Button asChild>
            <Link href="/business/anuncios?novo=1">
              <Plus size={18} />
              Novo anúncio
            </Link>
          </Button>
        )}
      </div>
      {p.guardado === "1" && (
        <p role="status" className="form-success">
          Rascunho guardado.{" "}
          {editing && <a href="#fotografias">Junta as fotografias em baixo.</a>}
        </p>
      )}
      {p.guardado === "enviado" && (
        <p role="status" className="form-success">
          Anúncio enviado para análise.
        </p>
      )}
      {!orgs?.length ? (
        <div className="empty-state">
          <Store size={36} />
          <h2>{members?.length && !ids.length ? "O teu papel não permite gerir anúncios." : "Precisas de um negócio aprovado."}</h2>
          <p>
            A criação de anúncios está disponível para proprietários e gestores
            de parceiros aprovados.
          </p>
          <Button asChild>
            <Link href="/business/candidatura">
              <Plus size={18} />
              Apresentar negócio
            </Link>
          </Button>
        </div>
      ) : editor ? (
        <section className="account-card">
          <h2>{editing ? "Editar anúncio" : "Criar anúncio"}</h2>
          <ListingForm
            key={editing ? `${editing.id}:${editing.revision}` : "new"}
            organizations={orgs}
            item={editing}
            hasPhotos={!!editing?.listing_photos.length}
          />
          {editing?.category === "eventos" && (
            <div className="notice">
              <p>Um evento precisa de data e bilhetes antes de ir para análise.</p>
              <Button asChild variant="outline">
                <Link href="/business/disponibilidade">
                  <CalendarPlus size={18} />
                  Definir data e bilhetes
                </Link>
              </Button>
            </div>
          )}
          {editing && (
            <section id="fotografias">
              <h2>Fotografias</h2>
              <PhotoGallery photos={editing.listing_photos} />
              <ListingOperations
                key={editing.id + ":" + editing.revision}
                id={editing.id}
                revision={editing.revision}
                photos={editing.listing_photos}
                editable={
                  editing.status === "draft" &&
                  ["draft", "rejected"].includes(editing.review_status)
                }
                archived={editing.status === "archived"}
              />
              {editing.status !== "archived" &&
              ["draft", "rejected"].includes(editing.review_status) &&
              editing.listing_photos.length < 8 ? (
                <PhotoUpload
                  id={editing.id}
                  title={editing.title}
                  count={editing.listing_photos.length}
                />
              ) : (
                <p className="notice">
                  Para adicionar fotografias, guarda o anúncio como rascunho.
                  Máximo de 8 fotografias.
                </p>
              )}
            </section>
          )}
        </section>
      ) : (
        <>
          <p className="notice">
            Até 100 anúncios mais recentes. Só anúncios aprovados ficam visíveis
            no catálogo.
          </p>
          <div className="info-grid">
            {items?.map((i) => (
              <article key={i.id}>
                <span className="status-badge">
                  {i.status === "archived"
                    ? "Arquivado"
                    : reviewLabels[i.review_status]}
                </span>
                <h2>{i.title}</h2>
                <p>
                  {i.location} · {(i.price_minor / 100).toLocaleString("pt-MZ")}{" "}
                  MZN / {i.price_unit}
                </p>
                {i.review_notes && <p>Nota da equipa: {i.review_notes}</p>}
                <Button asChild variant="outline">
                  <Link href={`/business/anuncios?editar=${i.id}`}>
                    <Pencil size={18} />
                    Editar anúncio
                  </Link>
                </Button>
              </article>
            ))}
          </div>
          {!items?.length && (
            <div className="empty-state">
              <h2>A tua primeira oferta começa aqui.</h2>
              <p>
                Cria um anúncio com uma descrição clara e um preço de
                referência.
              </p>
            </div>
          )}
        </>
      )}
    </main>
  );
}
export const dynamic = "force-dynamic";
