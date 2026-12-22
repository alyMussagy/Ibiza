"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { shrinkPhoto } from "@/features/media/resize";
import { placePhotoUrl } from "@/features/places/catalog";

export function PlacePhoto({ id, name, path }: { id: string; name: string; path?: string | null }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("photo");
    if (!(file instanceof File) || !file.size) return setError("Escolhe uma fotografia.");
    setPending(true);
    setError("");
    try {
      const photo = await shrinkPhoto(file, 1280);
      const supabase = createClient();
      const next = `${id}/${crypto.randomUUID()}.jpg`;
      const sent = await supabase.storage.from("place-photos").upload(next, photo, { contentType: "image/jpeg" });
      if (sent.error) throw sent.error;
      const saved = await supabase.rpc("set_place_photo", { target: id, object_name: next });
      if (saved.error) throw saved.error;
      // A fotografia anterior deixa de ser usada; se falhar, fica apenas um ficheiro a mais.
      if (path) await supabase.storage.from("place-photos").remove([path]);
      form.reset();
      router.refresh();
    } catch {
      setError("Não foi possível guardar a fotografia. Confirma que a migração 0022 foi aplicada e que o ficheiro é JPG, PNG ou WebP.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={upload} className="account-form">
      <h3>Fotografia</h3>
      {path && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="place-image" src={placePhotoUrl(path)} alt={`Fotografia de ${name}`} />
      )}
      <label>
        {path ? "Trocar fotografia" : "Escolher fotografia"}
        <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required disabled={pending} />
      </label>
      {error && <p role="alert" className="form-error">{error}</p>}
      <Button variant="outline" disabled={pending}>
        {pending ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />}
        {pending ? "A carregar…" : "Guardar fotografia"}
      </Button>
    </form>
  );
}
