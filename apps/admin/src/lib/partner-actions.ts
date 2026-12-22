"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { emailSchema } from "@/features/auth/validation";
import { partnerSchema } from "@/features/partners/validation";
import { requireAdmin } from "./auth";

export type PartnerState = { error?: string; values?: Record<string, string> };

export async function createPartner(_: PartnerState, form: FormData): Promise<PartnerState> {
  const { supabase } = await requireAdmin("/parceiros");
  // Devolve o que foi escrito: o React limpa o formulário depois de cada envio.
  const values = Object.fromEntries(
    [...form].filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
  const owner = emailSchema.safeParse(values.ownerEmail);
  const parsed = partnerSchema.safeParse(values);
  if (!owner.success || !parsed.success)
    return { values, error: "Confere os campos. O telefone precisa de 7 algarismos e a descrição de 20 caracteres." };
  const { error } = await supabase.rpc("admin_create_partner", {
    owner_email: owner.data,
    business_name: parsed.data.name,
    business_type: parsed.data.businessType,
    contact_email: parsed.data.email,
    phone_number: parsed.data.phone,
    business_location: parsed.data.location,
    business_description: parsed.data.description,
  });
  if (error)
    return {
      values,
      error: error.message.includes("Owner account not found")
        ? "Não há conta confirmada com esse email. O parceiro tem de se registar no site primeiro."
        : error.message.includes("own organization")
          ? "Não podes registar um negócio na tua própria conta de administrador."
          : error.message.includes("already exists")
            ? "Essa conta já tem um negócio com este nome."
            : "Não foi possível registar. Confirma que a migração 0021 foi aplicada.",
    };
  revalidatePath("/parceiros");
  redirect("/parceiros?criado=1");
}
