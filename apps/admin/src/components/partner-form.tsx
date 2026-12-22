"use client";
import { useActionState } from "react";
import { LoaderCircle, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { createPartner, type PartnerState } from "@admin/lib/partner-actions";

export function PartnerForm() {
  const [state, action, pending] = useActionState<PartnerState, FormData>(createPartner, {});
  const v = state.values ?? {};
  return (
    <form action={action} className="account-form">
      <label>Email da conta do parceiro (já registada no site)<input name="ownerEmail" type="email" required maxLength={254} defaultValue={v.ownerEmail} /></label>
      <label>Nome do negócio<input name="name" required minLength={2} maxLength={120} defaultValue={v.name} /></label>
      <label>
        Tipo de negócio
        <FormSelect
          key={v.businessType}
          name="businessType"
          label="Tipo de negócio"
          required
          defaultValue={v.businessType ?? ""}
          options={[
            { value: "", label: "Selecciona" },
            { value: "estadias", label: "Alojamento" },
            { value: "eventos", label: "Eventos" },
            { value: "restaurantes", label: "Restaurante" },
            { value: "experiencias", label: "Experiências" },
          ]}
        />
      </label>
      <label>Email de contacto do negócio<input name="email" type="email" required maxLength={254} defaultValue={v.email} /></label>
      <label>Telefone<input name="phone" type="tel" required minLength={7} maxLength={30} defaultValue={v.phone} /></label>
      <label>Localidade<input name="location" required minLength={2} maxLength={160} defaultValue={v.location} placeholder="Praia do Tofo" /></label>
      <label>Descrição (mínimo 20 caracteres)<textarea name="description" rows={4} required minLength={20} maxLength={2000} defaultValue={v.description} /></label>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      <Button disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" /> : <UserPlus size={18} aria-hidden="true" />}
        {pending ? "A registar…" : "Registar parceiro aprovado"}
      </Button>
    </form>
  );
}
