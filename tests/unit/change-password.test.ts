import { it, expect, vi } from "vitest";
import { changePassword } from "../../src/features/auth/change-password";

const deps = (currentOk = true) => ({
  verifyCurrent: vi.fn(async () => currentOk),
  update: vi.fn(async () => null),
  signOutOthers: vi.fn(async () => null),
});
const input = { current: "antiga-palavra-1", next: "nova-palavra-passe", confirmation: "nova-palavra-passe" };

it("só altera depois de confirmar a palavra-passe actual", async () => {
  const wrong = deps(false);
  expect((await changePassword(input, wrong)).error).toContain("actual");
  expect(wrong.update).not.toHaveBeenCalled();
  const right = deps();
  expect((await changePassword(input, right)).success).toContain("alterada");
  expect(right.update).toHaveBeenCalledWith(input.next);
  expect(right.signOutOthers).toHaveBeenCalled();
});

it("recusa palavras-passe curtas, diferentes ou iguais à actual sem contactar o servidor", async () => {
  for (const bad of [
    { ...input, next: "curta", confirmation: "curta" },
    { ...input, confirmation: "outra-palavra-passe" },
    { ...input, next: input.current, confirmation: input.current },
    { ...input, current: "" },
  ]) {
    const d = deps();
    expect((await changePassword(bad, d)).error).toBeTruthy();
    expect(d.verifyCurrent).not.toHaveBeenCalled();
  }
});
