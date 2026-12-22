"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { shrinkPhoto } from "@/features/media/resize";

export function PhotoUpload({
  id,
  title,
  count,
}: {
  id: string;
  title: string;
  count: number;
}) {
  const [progress, setProgress] = useState(""),
    [error, setError] = useState("");
  const router = useRouter();
  const pending = !!progress;
  const free = 8 - count;

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const files = data.getAll("photo").filter((f): f is File => f instanceof File && !!f.size);
    const description = String(data.get("alt") ?? "").trim();
    if (!files.length) return setError("Escolhe pelo menos uma fotografia.");
    if (files.length > free) return setError(`Só cabem mais ${free} fotografia(s). Escolhe menos.`);
    setError("");
    let sent = 0;
    try {
      const supabase = createClient();
      for (const file of files) {
        setProgress(`A carregar ${sent + 1} de ${files.length}…`);
        const photo = await shrinkPhoto(file).catch(() => {
          throw new Error(`Não foi possível abrir "${file.name}". Usa JPG, PNG ou WebP.`);
        });
        // A revisão muda a cada fotografia associada.
        const current = await supabase.from("listings").select("revision").eq("id", id).single();
        if (current.error) throw new Error("Não foi possível consultar o anúncio.");
        const path = `${id}/${crypto.randomUUID()}.jpg`;
        const result = await supabase.storage
          .from("listing-photos")
          .upload(path, photo, { upsert: false, contentType: "image/jpeg" });
        if (result.error)
          throw new Error("Não foi possível carregar. O anúncio deve estar em rascunho e o negócio aprovado.");
        const attached = await supabase.rpc("attach_listing_photo", {
          target_listing: id,
          object_name: path,
          alternative_text:
            description.length >= 3 ? description : `${title} — fotografia ${count + sent + 1}`,
          expected_revision: current.data.revision,
        });
        if (attached.error)
          throw new Error("A fotografia foi carregada mas não associada. Actualiza a página antes de tentar novamente.");
        sent += 1;
      }
      form.reset();
    } catch (e) {
      const reason = e instanceof Error ? e.message : "Não foi possível carregar.";
      setError(sent ? `${sent} fotografia(s) guardada(s). ${reason}` : reason);
    } finally {
      setProgress("");
      router.refresh();
    }
  }

  return (
    <form onSubmit={upload} className="account-form">
      <label>
        Fotografias (podes escolher várias)
        <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" multiple required disabled={pending} />
      </label>
      <label>
        Descrição (opcional)
        <input name="alt" maxLength={200} placeholder="Ex.: Vista da varanda sobre a praia" disabled={pending} />
      </label>
      <p>Até 8 fotografias. São reduzidas automaticamente e a localização GPS é retirada antes do envio.</p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {pending && <p role="status">{progress}</p>}
      <Button disabled={pending}>
        {pending ? (
          <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
        ) : (
          <Upload size={18} aria-hidden="true" />
        )}
        {pending ? "A carregar…" : "Adicionar fotografias"}
      </Button>
    </form>
  );
}
