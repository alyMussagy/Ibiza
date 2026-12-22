import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { categories } from "@/features/listings/catalog";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/ofertas", "/mapa", "/business", "/sobre", "/privacidade", ...categories.map((c) => `/${c.slug}`)];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let offers: string[] = [];
  if (url && key) {
    // Cliente anónimo: a RLS limita a ofertas publicadas de parceiros aprovados.
    const { data } = await createClient(url, key, { auth: { persistSession: false } })
      .from("listings")
      .select("id")
      .eq("status", "published")
      .limit(5000);
    offers = (data ?? []).map((item) => `/ofertas/${item.id}`);
  }
  return [...pages, ...offers].map((page) => ({ url: `${siteUrl}${page}` }));
}
