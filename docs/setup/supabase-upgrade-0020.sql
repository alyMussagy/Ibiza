-- Executar depois de 0019.
-- Guia de locais para o mapa. Escrita apenas por administradores, através de save_place.
CREATE TABLE IF NOT EXISTS public.places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(name) BETWEEN 2 AND 120),
  category text NOT NULL CHECK (category IN ('restaurante','bar','alojamento','actividade','praia','compras','transporte','dinheiro','saude','combustivel')),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 600),
  locality text NOT NULL CHECK (length(locality) BETWEEN 2 AND 80),
  address text NOT NULL DEFAULT '' CHECK (length(address) <= 200),
  phone text NOT NULL DEFAULT '' CHECK (phone = '' OR phone ~ '^[+0-9 ()-]{6,30}$'),
  website text NOT NULL DEFAULT '' CHECK (website = '' OR (website ~ '^https://[^ ]+$' AND length(website) <= 300)),
  opening_hours text NOT NULL DEFAULT '' CHECK (length(opening_hours) <= 200),
  latitude double precision NOT NULL CHECK (latitude BETWEEN -27 AND -10),
  longitude double precision NOT NULL CHECK (longitude BETWEEN 30 AND 41),
  published boolean NOT NULL DEFAULT false,
  featured_until date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.places FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.places TO anon, authenticated;
DROP POLICY IF EXISTS published_places ON public.places;
CREATE POLICY published_places ON public.places FOR SELECT TO anon, authenticated USING (published);
DROP POLICY IF EXISTS admin_places ON public.places;
CREATE POLICY admin_places ON public.places FOR SELECT TO authenticated USING (public.is_platform_admin());
CREATE OR REPLACE FUNCTION public.save_place(target uuid, payload jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE item public.places%ROWTYPE; saved uuid;
BEGIN
  IF NOT public.is_platform_admin() OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=auth.uid() AND email_confirmed_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Administrator required';
  END IF;
  item := jsonb_populate_record(NULL::public.places, payload);
  IF target IS NULL THEN
    INSERT INTO public.places(name,category,description,locality,address,phone,website,opening_hours,latitude,longitude,published,featured_until)
    VALUES(trim(item.name),item.category,coalesce(item.description,''),trim(item.locality),coalesce(item.address,''),coalesce(item.phone,''),
      coalesce(item.website,''),coalesce(item.opening_hours,''),item.latitude,item.longitude,coalesce(item.published,false),item.featured_until)
    RETURNING id INTO saved;
  ELSE
    UPDATE public.places SET name=trim(item.name),category=item.category,description=coalesce(item.description,''),locality=trim(item.locality),
      address=coalesce(item.address,''),phone=coalesce(item.phone,''),website=coalesce(item.website,''),opening_hours=coalesce(item.opening_hours,''),
      latitude=item.latitude,longitude=item.longitude,published=coalesce(item.published,false),featured_until=item.featured_until,updated_at=now()
    WHERE id=target RETURNING id INTO saved;
    IF saved IS NULL THEN RAISE EXCEPTION 'Place unavailable'; END IF;
  END IF;
  INSERT INTO public.audit_logs(actor_id,organization_id,action,details)
    VALUES(auth.uid(),NULL,'place.saved',jsonb_build_object('place_id',saved,'published',coalesce(item.published,false),'featured_until',item.featured_until));
  RETURN saved;
END $$;
REVOKE ALL ON FUNCTION public.save_place(uuid,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_place(uuid,jsonb) TO authenticated;
