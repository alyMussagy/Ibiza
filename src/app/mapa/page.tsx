import { createServerSupabase, hasSupabaseConfig } from "@/lib/supabase/server";
import { PlaceMap } from "@/components/places/place-map";
import { isSponsored, todayInMaputo, type Place } from "@/features/places/catalog";

export const metadata = {
  title: "Mapa de Inhambane",
  description: "Restaurantes, alojamentos, actividades e serviços úteis em Inhambane, num só mapa.",
  alternates: { canonical: "/mapa" },
};
export const dynamic = "force-dynamic";

export default async function MapPage() {
  let places: Place[] = [];
  let unavailable = !hasSupabaseConfig();
  if (!unavailable) {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase
      .from("places")
      .select("id,name,category,description,locality,address,phone,website,opening_hours,latitude,longitude,published,featured_until")
      .eq("published", true)
      .order("name")
      .limit(500);
    unavailable = !!error;
    places = (data ?? []) as Place[];
  }
  const today = todayInMaputo();
  // Patrocinados primeiro, sempre identificados como tal.
  places.sort((a, b) => Number(isSponsored(b, today)) - Number(isSponsored(a, today)));
  return (
    <main id="main" className="shell category-page">
      <span className="eyebrow coral">PLANEIA A TUA VIAGEM</span>
      <h1>Inhambane no mapa.</h1>
      <p className="lead">Onde comer, dormir e passear, e os serviços de que vais precisar.</p>
      {unavailable ? (
        <p className="notice">Os locais não estão disponíveis neste momento.</p>
      ) : !places.length ? (
        <p className="notice">Estamos a juntar os primeiros locais.</p>
      ) : null}
      <PlaceMap places={places} today={today} />
    </main>
  );
}
