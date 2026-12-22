"use server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createServerSupabase, hasSupabaseConfig } from "@/lib/supabase/server";
import { loginSchema } from "@/features/auth/validation";
import { adminNext, adminOAuthNextCookie, adminOrigin, requireAdminAccount } from "./auth";

export async function googleSignInAdmin(form: FormData) {
  if (!hasSupabaseConfig()) redirect("/login?notice=google-unavailable");
  let authUrl: string | undefined;
  try {
    const supabase = await createServerSupabase(true);
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${adminOrigin()}/auth/callback` },
    });
    if (!error && data.url) {
      (await cookies()).set(adminOAuthNextCookie, adminNext(form.get("next")), {
        httpOnly: true,
        sameSite: "lax",
        secure: new URL(adminOrigin()).protocol === "https:",
        path: "/auth/callback",
        maxAge: 600,
      });
      authUrl = data.url;
    }
  } catch {
    // Show a safe message on the login page.
  }
  if (authUrl) redirect(authUrl);
  redirect("/login?notice=google-unavailable");
}

export async function signInAdmin(
  _previous: { error?: string },
  form: FormData,
): Promise<{ error?: string }> {
  const parsed = loginSchema.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!parsed.success) return { error: "Confere o email e a palavra-passe." };
  const supabase = await createServerSupabase(true);
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user?.email_confirmed_at)
    return { error: "Não foi possível entrar. Confere os dados e a confirmação do email." };
  const { data: role, error: roleError } = await supabase
    .from("platform_roles")
    .select("role")
    .eq("profile_id", data.user.id)
    .maybeSingle();
  if (roleError || role?.role !== "super_admin") {
    await supabase.auth.signOut();
    return { error: "Esta conta não tem acesso à administração do IBIZA." };
  }
  redirect(adminNext(form.get("next")));
}

export async function signOutAdmin() {
  const supabase = await createServerSupabase(true);
  await supabase.auth.signOut();
  redirect("/login");
}

export type MfaState = {
  error?: string;
  enrolment?: { factorId: string; qr: string; secret: string };
};

export async function startMfaEnrolment(): Promise<MfaState> {
  await requireAdminAccount();
  const supabase = await createServerSupabase(true);
  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
  if (listError) return { error: "Não foi possível consultar o segundo factor." };
  // Configurações abandonadas a meio impedem uma nova; só se removem as não verificadas.
  for (const factor of factors.all)
    if (factor.factor_type === "totp" && factor.status === "unverified")
      await supabase.auth.mfa.unenroll({ factorId: factor.id });
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "IBIZA Operação",
  });
  if (error) return { error: "Não foi possível iniciar a configuração. Confirma que o TOTP está activo no Supabase." };
  return { enrolment: { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret } };
}

export async function verifyMfa(previous: MfaState, form: FormData): Promise<MfaState> {
  await requireAdminAccount();
  const code = String(form.get("code") || "").trim();
  const factorId = String(form.get("factorId") || "");
  if (!/^\d{6}$/.test(code) || !factorId)
    return { ...previous, error: "Escreve o código de 6 dígitos." };
  const supabase = await createServerSupabase(true);
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { ...previous, error: "Código incorrecto ou expirado. Tenta o código seguinte." };
  redirect(adminNext(form.get("next")));
}
