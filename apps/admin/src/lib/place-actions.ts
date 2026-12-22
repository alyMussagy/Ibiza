"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "./auth";
import { parseCoordinates, placeCategories } from "@/features/places/catalog";

const text = (max: number) => z.string().trim().max(max);
const schema = z.object({
  id: z.union([z.uuid(), z.literal("")]),
  name: text(120).min(2),
  category: z.enum(placeCategories.map((c) => c.value)),
  locality: text(80).min(2),
  description: text(600),
  address: text(200),
  phone: z.union([z.literal(""), z.string().trim().regex(/^[+0-9 ()-]{6,30}$/)]),
  website: z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(300)]),
  opening_hours: text(200),
  coordinates: z.string(),
  featured_until: z.union([z.literal(""), z.iso.date()]),
});

export async function savePlace(_: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const { supabase } = await requireAdmin("/locais");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return { error: "Confere os campos: nome, tipo, localidade, telefone e endereço da página (https://)." };
  const { id, coordinates, featured_until, ...fields } = parsed.data;
  const position = parseCoordinates(coordinates);
  if (!position) return { error: "Coordenadas inválidas. Usa o formato -23.8535, 35.5472." };
  const { data: saved, error } = await supabase.rpc("save_place", {
    target: id || null,
    payload: { ...fields, ...position, featured_until: featured_until || null, published: form.get("published") === "sim" },
  });
  if (error) return { error: "Não foi possível guardar o local." };
  revalidatePath("/locais");
  const result = form.get("published") === "sim" ? "publicado" : "rascunho";
  // Um local novo abre logo para se juntar a fotografia.
  redirect(id ? `/locais?guardado=${result}` : `/locais?editar=${saved}&guardado=${result}`);
}
