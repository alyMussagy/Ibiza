import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@admin/lib/auth";
import { PlaceForm } from "@admin/components/place-form";
import { PlacePhoto } from "@admin/components/place-photo";
import { Button } from "@/components/ui/button";
import { isSponsored, placeCategories, type Place } from "@/features/places/catalog";

export const metadata = { title: "Locais do mapa" };
export const dynamic = "force-dynamic";

export default async function Places({ searchParams }: { searchParams: Promise<{ editar?: string; novo?: string; guardado?: string }> }) {
  const { supabase } = await requireAdmin("/locais");
  const p = await searchParams;
  const { data, error } = await supabase.from("places").select("*").order("name").limit(500);
  if (error) throw new Error("Não foi possível carregar os locais. Confirma que a migração 0020 foi aplicada.");
  const places = (data ?? []) as Place[];
  const editing = places.find((item) => item.id === p.editar);
  return (
    <main id="main" className="shell category-page">
      <span className="eyebrow coral">MAPA E PUBLICIDADE</span>
      <h1>Locais.</h1>
      <p className="lead">Estabelecimentos e serviços que aparecem no mapa do site.</p>
      {p.guardado === "publicado" && <p role="status" className="form-success">Local publicado no mapa do site.</p>}
      {p.guardado === "rascunho" && <p role="status" className="form-success">Guardado como rascunho. Ainda não aparece no site.</p>}
      {editing || p.novo === "1" ? (
        <section className="account-card">
          <h2>{editing ? "Editar local" : "Novo local"}</h2>
          <PlaceForm key={editing?.id ?? "new"} place={editing} />
          {editing ? (
            <PlacePhoto key={editing.id} id={editing.id} name={editing.name} path={editing.photo_path} />
          ) : (
            <p>A fotografia junta-se depois de guardar o local.</p>
          )}
          <Link href="/locais" className="text-link">Cancelar</Link>
        </section>
      ) : (
        <>
          <Button asChild>
            <Link href="/locais?novo=1"><Plus size={18} aria-hidden="true" />Novo local</Link>
          </Button>
          <div className="info-grid">
            {places.map((item) => (
              <article key={item.id}>
                <span className="status-badge">{item.published ? (isSponsored(item) ? "Publicado · Patrocinado" : "Publicado") : "Rascunho"}</span>
                <h2>{item.name}</h2>
                <p>{placeCategories.find((c) => c.value === item.category)?.label} · {item.locality}</p>
                {item.featured_until && <p>Destaque pago até {item.featured_until.split("-").reverse().join("/")}</p>}
                <Button asChild variant="outline">
                  <Link href={`/locais?editar=${item.id}`}><Pencil size={18} aria-hidden="true" />Editar</Link>
                </Button>
              </article>
            ))}
          </div>
          {!places.length && <p className="empty-state">Ainda não há locais. Começa pelos que os turistas mais procuram.</p>}
        </>
      )}
    </main>
  );
}
