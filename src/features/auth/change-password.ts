import { passwordSchema } from "./validation";

export type ChangePasswordState = { error?: string; success?: string };

type AuthError = { code?: string } | null;

export type ChangePasswordDeps = {
  /** Confirma a palavra-passe actual sem tocar na sessão em curso. */
  verifyCurrent: (password: string) => Promise<boolean>;
  update: (password: string) => Promise<AuthError>;
  signOutOthers: () => Promise<AuthError>;
};

export async function changePassword(
  input: { current: string; next: string; confirmation: string },
  deps: ChangePasswordDeps,
): Promise<ChangePasswordState> {
  if (!input.current) return { error: "Escreve a palavra-passe actual." };
  if (!passwordSchema.safeParse(input.next).success)
    return { error: "A nova palavra-passe tem de ter entre 12 e 128 caracteres." };
  if (input.next !== input.confirmation)
    return { error: "A confirmação não é igual à nova palavra-passe." };
  if (input.next === input.current)
    return { error: "A nova palavra-passe tem de ser diferente da actual." };
  if (!(await deps.verifyCurrent(input.current)))
    return { error: "A palavra-passe actual não está correcta." };
  const error = await deps.update(input.next);
  if (error)
    return {
      error:
        error.code === "reauthentication_needed"
          ? "Por segurança, termina a sessão, entra de novo e repete a alteração."
          : "Não foi possível alterar a palavra-passe. Tenta uma diferente.",
    };
  if (await deps.signOutOthers())
    return { success: "Palavra-passe alterada. Não foi possível terminar as outras sessões." };
  return { success: "Palavra-passe alterada. As outras sessões foram terminadas." };
}
