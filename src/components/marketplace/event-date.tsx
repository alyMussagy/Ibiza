import { CalendarDays } from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatPeriod } from "@/features/reservations/validation";

/** Próxima data de um evento publicado, lida dos períodos abertos. */
export async function EventDate({ id }: { id: string }) {
  const db = await createServerSupabase();
  const { data, error } = await db.rpc("available_periods", { target_listing: id });
  if (error) return null;
  const next = data?.[0]?.starts_at as string | undefined;
  return (
    <p>
      <CalendarDays size={16} aria-hidden="true" /> {next ? formatPeriod(next) : "Data por anunciar"}
    </p>
  );
}
