export const placeCategories = [
  { value: "restaurante", label: "Restaurantes", color: "#e8590c" },
  { value: "bar", label: "Bares e noite", color: "#ae3ec9" },
  { value: "alojamento", label: "Alojamentos", color: "#1c7ed6" },
  { value: "actividade", label: "Actividades", color: "#0ca678" },
  { value: "praia", label: "Praias e pontos de interesse", color: "#1098ad" },
  { value: "compras", label: "Compras", color: "#f08c00" },
  { value: "transporte", label: "Transportes", color: "#495057" },
  { value: "dinheiro", label: "Bancos e ATM", color: "#2b8a3e" },
  { value: "saude", label: "Saúde e farmácias", color: "#e03131" },
  { value: "combustivel", label: "Combustível", color: "#5c3d2e" },
] as const;

export type Place = {
  id: string;
  name: string;
  category: string;
  description: string;
  locality: string;
  address: string;
  phone: string;
  website: string;
  opening_hours: string;
  latitude: number;
  longitude: number;
  published: boolean;
  featured_until: string | null;
  photo_path?: string | null;
};

export function placePhotoUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/place-photos/${path}`;
}

/** Data de hoje em Moçambique (UTC+2), no formato AAAA-MM-DD. */
export function todayInMaputo(now = Date.now()) {
  return new Date(now + 7200000).toISOString().slice(0, 10);
}

export function isSponsored(place: Pick<Place, "featured_until">, today = todayInMaputo()) {
  return !!place.featured_until && place.featured_until >= today;
}

/** Aceita o que o Google Maps copia: "-23.8535, 35.5472". Só coordenadas de Moçambique. */
export function parseCoordinates(value: string) {
  const match = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(value);
  if (!match) return null;
  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (latitude < -27 || latitude > -10 || longitude < 30 || longitude > 41) return null;
  return { latitude, longitude };
}
