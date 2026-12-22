import "server-only";
import { redirect } from "next/navigation";
import { createServerSupabase, hasSupabaseConfig } from "@/lib/supabase/server";
import { safeNext } from "./validation";
export async function requireUser(next = "/perfil") {
  if (!hasSupabaseConfig())
    redirect(`/login?next=${encodeURIComponent(safeNext(next))}`);
  const supabase = await createServerSupabase();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user || !user.email_confirmed_at)
    redirect(`/login?next=${encodeURIComponent(safeNext(next))}`);
  return { supabase, user };
}
export async function requireAdmin(next = "/admin") {
  const session = await requireUser(next);
  const { data, error } = await session.supabase
    .from("platform_roles")
    .select("role")
    .eq("profile_id", session.user.id)
    .maybeSingle();
  if (error || data?.role !== "super_admin")
    redirect("/perfil?notice=sem-permissao");
  // As acções administrativas só correm no painel, que tem a página /mfa.
  const { data: level, error: levelError } =
    await session.supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (levelError || level?.currentLevel !== "aal2") redirect("/mfa");
  return session;
}
