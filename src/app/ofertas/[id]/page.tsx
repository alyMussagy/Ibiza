import { StayRequestForm } from "@/components/forms/stay-forms";
import { randomUUID } from "node:crypto";
import { ReservationRequestForm } from "@/components/forms/reservation-forms";
import { FavoriteButton } from "@/components/forms/favorite-button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ArrowLeft, MapPin, Store, Heart } from "lucide-react";
import { createServerSupabase, hasSupabaseConfig } from "@/lib/supabase/server";
import { recordFunnelEvent } from "@/features/analytics/funnel";
import { EventDate } from "@/components/marketplace/event-date";
import { PhotoGallery } from "@/components/marketplace/photo-gallery";
import { Button } from "@/components/ui/button";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const fallback = { title: "Oferta do parceiro" };
  if (!z.uuid().safeParse(id).success || !hasSupabaseConfig()) return fallback;
  const { data } = await (await createServerSupabase())
    .from("listings")
    .select("title,description,location")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return fallback;
  return {
    title: `${data.title} · ${data.location}`,
    description: data.description.slice(0, 160),
    alternates: { canonical: `/ofertas/${id}` },
  };
}
export default async function OfferDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success || !hasSupabaseConfig()) notFound();
  const supabase = await createServerSupabase();
  const { data: item, error } = await supabase
    .from("listings")
    .select(
      "id,title,description,location,price_minor,price_unit,category,organizations!inner(name,approval),listing_photos(id,alt,position)",
    )
    .eq("id", id)
    .eq("status", "published")
    .eq("organizations.approval", "approved")
    .maybeSingle();
  if (error) throw new Error("Não foi possível consultar esta oferta.");
  if (!item) notFound();
  await recordFunnelEvent("offer_viewed", item.id);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const favorite = user
    ? await supabase
        .from("favorites")
        .select("listing_id")
        .eq("profile_id", user.id)
        .eq("listing_id", id)
        .maybeSingle()
    : { data: null, error: null };
  if (favorite.error)
    throw new Error("Não foi possível consultar os favoritos.");
  const availability = await supabase.rpc("available_periods", {
    target_listing: id,
  });
  if (availability.error && availability.error.code !== "PGRST202")
    throw new Error("Não foi possível consultar a disponibilidade.");
  const labels =
    item.category === "eventos"
      ? await supabase.rpc("event_categories", { target_listing: id })
      : { data: [] };
  const periods = (availability.data ?? []).map((p: { id: string }) => ({
    ...p,
    category_name: labels.data?.find(
      (c: { slot_id: string }) => c.slot_id === p.id,
    )?.name,
  }));
  const org = Array.isArray(item.organizations)
    ? item.organizations[0]
    : item.organizations;
  const loginHref = `/login?next=${encodeURIComponent(`/ofertas/${id}`)}`;
  return (
    <main id="main" className="shell category-page">
      <Button asChild variant="outline">
        <Link href="/ofertas">
          <ArrowLeft size={18} />
          Todas as ofertas
        </Link>
      </Button>
      <span className="eyebrow coral">{item.category}</span>
      <h1>{item.title}</h1>
      <p className="lead">
        <MapPin size={20} aria-hidden="true" /> {item.location}
      </p>
      {item.category === "eventos" && <EventDate id={item.id} />}
      {user?.email_confirmed_at ? (
        <FavoriteButton id={id} saved={!!favorite.data} />
      ) : (
        <Button asChild variant="outline">
          <Link href={loginHref}>
            <Heart size={18} aria-hidden="true" />
            Entrar para guardar
          </Link>
        </Button>
      )}
      <PhotoGallery photos={item.listing_photos} />
      <div className="offer-details">
        <section>
          <h2>O que te espera</h2>
          <p className="offer-description">{item.description}</p>
          <p>
            <Store size={20} aria-hidden="true" /> Por {org?.name}
          </p>
        </section>
        <aside className="account-card">
          <span className="eyebrow">PREÇO DE REFERÊNCIA</span>
          <h2>{(item.price_minor / 100).toLocaleString("pt-MZ")} MZN</h2>
          <p>por {item.price_unit}</p>
          <p className="notice">
            O preço dos períodos disponíveis pode variar. O total exacto aparece
            antes do envio do pedido. Sem pagamento online.
          </p>
          <h3>Escolhe quando queres ir</h3>
          {item.category === "estadias" ? (
            user?.email_confirmed_at ? (
              <StayRequestForm id={id} requestKey={randomUUID()} />
            ) : (
              <Button asChild>
                <Link href={loginHref}>
                  <Store size={18} />
                  Entrar para escolher datas
                </Link>
              </Button>
            )
          ) : periods.length ? (
            user?.email_confirmed_at ? (
              <ReservationRequestForm
                periods={periods}
                requestKey={randomUUID()}
              />
            ) : (
              <Button asChild>
                <Link href={loginHref}>Entrar para pedir reserva</Link>
              </Button>
            )
          ) : (
            <p>Ainda não há períodos disponíveis para esta oferta.</p>
          )}
        </aside>
      </div>
    </main>
  );
}
export const dynamic = "force-dynamic";
