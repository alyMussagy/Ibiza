import { notFound } from "next/navigation";
import { categories } from "@/features/listings/catalog";
import { LiveOffers } from "@/components/marketplace/live-offers";
import { SearchForm } from "@/components/marketplace/search-form";
import { CategoryRail } from "@/components/marketplace/category-rail";
// Endereços desconhecidos respondem 404 em vez de uma página 200.
export const dynamicParams = false;
export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const found = categories.find((c) => c.slug === category);
  if (!found) return { title: "Página não encontrada" };
  return {
    title: `${found.label} em Inhambane`,
    description: found.description,
    alternates: { canonical: `/${found.slug}` },
  };
}
export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const c = categories.find((c) => c.slug === category);
  if (!c) notFound();
  return (
    <main id="main" className="shell category-page">
      <span className="eyebrow coral">DESCOBRE INHAMBANE</span>
      <h1>{c.label}</h1>
      <p className="lead">{c.description}</p>
      <CategoryRail current={c.slug} />
      <SearchForm category={c.slug} />
      <LiveOffers category={c.slug} limit={12} />
    </main>
  );
}
