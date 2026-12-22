import { PhotoGallery } from "@/components/marketplace/photo-gallery";
import { ClipboardCheck } from "lucide-react";
import { requireAdmin } from "@admin/lib/auth";
import { ListingReviewForm } from "@/components/forms/listing-form";
import { PartnerTabs } from "@admin/components/partner-tabs";
export const metadata = { title: "Revisão de anúncios" };
export default async function ListingModeration() {
  const { supabase } = await requireAdmin("/anuncios");
  const { data: items, error } = await supabase
    .from("listings")
    .select("*,listing_photos(id,alt,position)")
    .eq("review_status", "pending")
    .order("updated_at")
    .limit(100);
  if (error)
    throw new Error("Não foi possível carregar os anúncios para revisão.");
  return (
    <main id="main" className="shell category-page">
      <span className="eyebrow coral">ADMINISTRAÇÃO</span>
      <h1>Anúncios por rever.</h1>
      <PartnerTabs current="/anuncios" />
      {items?.length ? (
        <div className="admin-rows">
          {items.map((i) => (
            <details className="admin-row" key={`${i.id}:${i.revision}`}>
              <summary>
                <strong>{i.title}</strong>
                <span className="admin-row-meta">
                  {i.category} · {i.location} · {(i.price_minor / 100).toLocaleString("pt-MZ")}{" "}
                  MZN / {i.price_unit}
                </span>
                <span className="status-badge">
                  {i.listing_photos.length ? `${i.listing_photos.length} foto(s)` : "Sem fotografias"}
                </span>
              </summary>
              <p style={{ whiteSpace: "pre-wrap" }}>{i.description}</p>
              <PhotoGallery photos={i.listing_photos} />
              <ListingReviewForm id={i.id} revision={i.revision} />
            </details>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <ClipboardCheck size={36} />
          <h2>Tudo revisto por agora.</h2>
          <p>Novos anúncios enviados pelos parceiros aparecerão aqui.</p>
        </div>
      )}
    </main>
  );
}
export const dynamic = "force-dynamic";

