"use client";
import { useActionState } from "react";
import { EyeOff, LoaderCircle, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { placeCategories, type Place } from "@/features/places/catalog";
import { savePlace } from "@admin/lib/place-actions";
import { keepValues } from "@/components/forms/keep-values";
import { LocationPicker } from "./location-picker";

export function PlaceForm({ place }: { place?: Place }) {
  const [state, action, pending] = useActionState(savePlace, {});
  const live = !!place?.published;
  // O primeiro botão é o que a tecla Enter usa: nunca publica nem retira sem querer.
  return (
    <form action={action} onSubmit={keepValues(action)} className="account-form">
      <input type="hidden" name="id" value={place?.id ?? ""} />
      <fieldset>
        <legend>O essencial</legend>
        <label>Nome<input name="name" required minLength={2} maxLength={120} defaultValue={place?.name} /></label>
        <label>
          Tipo
          <FormSelect
            name="category"
            label="Tipo"
            required
            defaultValue={place?.category ?? ""}
            options={[{ value: "", label: "Selecciona" }, ...placeCategories.map((c) => ({ value: c.value, label: c.label }))]}
          />
        </label>
        <label className="wide-field">Descrição<textarea name="description" rows={3} maxLength={600} defaultValue={place?.description} /></label>
      </fieldset>
      <fieldset>
        <legend>Onde fica</legend>
        <label>Localidade<input name="locality" required minLength={2} maxLength={80} defaultValue={place?.locality} placeholder="Praia do Tofo" /></label>
        <label>Endereço ou referência<input name="address" maxLength={200} defaultValue={place?.address} /></label>
        <LocationPicker initial={place ? `${place.latitude}, ${place.longitude}` : ""} />
      </fieldset>
      <fieldset>
        <legend>Contactos e horário</legend>
        <label>Telefone<input name="phone" type="tel" maxLength={30} defaultValue={place?.phone} /></label>
        <label>Página ou rede social<input name="website" type="url" maxLength={300} defaultValue={place?.website} placeholder="https://" /></label>
        <label>Horário<input name="opening_hours" maxLength={200} defaultValue={place?.opening_hours} /></label>
      </fieldset>
      <fieldset>
        <legend>Publicação</legend>
        <p className="wide-field">
          {live ? "Este local está publicado no mapa do site." : "Este local ainda não aparece no site. Carrega em Publicar quando estiver pronto."}
        </p>
        <label>
          Patrocinado até (deixa vazio se não pagou destaque)
          <input name="featured_until" type="date" defaultValue={place?.featured_until ?? ""} />
        </label>
      </fieldset>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      <div className="account-links">
        <Button name="published" value={live ? "sim" : "nao"} variant={live ? "default" : "outline"} disabled={pending}>
          {pending ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" /> : <Save size={18} aria-hidden="true" />}
          {live ? "Actualizar no site" : "Guardar rascunho"}
        </Button>
        <Button name="published" value={live ? "nao" : "sim"} variant={live ? "outline" : "default"} disabled={pending}>
          {live ? <EyeOff size={18} aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
          {live ? "Retirar do site" : "Publicar"}
        </Button>
      </div>
      {pending && <p role="status">A processar…</p>}
    </form>
  );
}
