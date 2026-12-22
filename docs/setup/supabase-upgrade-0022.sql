-- Executar depois de 0021.
-- Uma fotografia por local. O mapa é público, por isso o balde também é; só administradores escrevem.
ALTER TABLE public.places ADD COLUMN IF NOT EXISTS photo_path text
  CHECK (photo_path IS NULL OR photo_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]jpg$');
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
VALUES('place-photos','place-photos',true,3145728,ARRAY['image/jpeg']) ON CONFLICT (id) DO NOTHING;
--> statement-breakpoint
DROP POLICY IF EXISTS place_photo_admin_read ON storage.objects;
CREATE POLICY place_photo_admin_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id='place-photos' AND public.is_platform_admin());
DROP POLICY IF EXISTS place_photo_admin_upload ON storage.objects;
CREATE POLICY place_photo_admin_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='place-photos' AND public.is_platform_admin());
DROP POLICY IF EXISTS place_photo_admin_delete ON storage.objects;
CREATE POLICY place_photo_admin_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id='place-photos' AND public.is_platform_admin());
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.set_place_photo(target uuid, object_name text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Administrator required'; END IF;
  IF object_name IS NOT NULL AND (split_part(object_name,'/',1)<>target::text
    OR NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='place-photos' AND name=object_name)) THEN
    RAISE EXCEPTION 'Upload missing';
  END IF;
  UPDATE public.places SET photo_path=object_name,updated_at=now() WHERE id=target;
  IF NOT FOUND THEN RAISE EXCEPTION 'Place unavailable'; END IF;
  INSERT INTO public.audit_logs(actor_id,organization_id,action,details)
    VALUES(auth.uid(),NULL,'place.photo_changed',jsonb_build_object('place_id',target));
END $$;
REVOKE ALL ON FUNCTION public.set_place_photo(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_place_photo(uuid,text) TO authenticated;
