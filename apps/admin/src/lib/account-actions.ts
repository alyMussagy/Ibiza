"use server";
import { createClient } from "@supabase/supabase-js";
import { changePassword, type ChangePasswordState } from "@/features/auth/change-password";
import { createServerSupabase } from "@/lib/supabase/server";
import { requireAdmin } from "./auth";

export async function changeAdminPassword(
  _previous: ChangePasswordState,
  form: FormData,
): Promise<ChangePasswordState> {
  const { user } = await requireAdmin("/conta");
  const supabase = await createServerSupabase(true);
  try {
    return await changePassword(
      {
        current: String(form.get("current") || ""),
        next: String(form.get("password") || ""),
        confirmation: String(form.get("confirmation") || ""),
      },
      {
        // Cliente à parte: entrar no cliente da sessão faria perder o segundo factor.
        verifyCurrent: async (password) => {
          const probe = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
            { auth: { persistSession: false, autoRefreshToken: false } },
          );
          const { error } = await probe.auth.signInWithPassword({ email: user.email!, password });
          if (!error) await probe.auth.signOut({ scope: "local" });
          return !error;
        },
        update: async (password) => (await supabase.auth.updateUser({ password })).error,
        signOutOthers: async () => (await supabase.auth.signOut({ scope: "others" })).error,
      },
    );
  } catch {
    return { error: "O serviço de contas está temporariamente indisponível." };
  }
}
