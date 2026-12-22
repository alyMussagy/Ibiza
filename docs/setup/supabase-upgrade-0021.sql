-- Executar depois de 0020.
-- Registo de um parceiro feito pelo administrador, para uma conta que já existe.
CREATE OR REPLACE FUNCTION public.admin_create_partner(owner_email text,business_name text,business_type text,contact_email text,phone_number text,business_location text,business_description text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); owner uuid; org uuid; application uuid;
BEGIN
  IF actor IS NULL OR NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Administrator required'; END IF;
  SELECT id INTO owner FROM auth.users WHERE lower(email)=lower(trim(owner_email)) AND email_confirmed_at IS NOT NULL FOR UPDATE;
  IF owner IS NULL THEN RAISE EXCEPTION 'Owner account not found'; END IF;
  -- Mantém a regra da revisão: ninguém aprova o próprio negócio.
  IF owner=actor THEN RAISE EXCEPTION 'Cannot review own organization'; END IF;
  IF business_name IS NULL OR length(trim(business_name)) NOT BETWEEN 2 AND 120 OR business_type IS NULL OR business_type NOT IN ('estadias','eventos','restaurantes','experiencias') OR contact_email IS NULL OR length(contact_email)>254 OR contact_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' OR phone_number IS NULL OR phone_number !~ '^[+0-9 ()-]{7,30}$' OR business_location IS NULL OR length(trim(business_location)) NOT BETWEEN 2 AND 160 OR business_description IS NULL OR length(trim(business_description)) NOT BETWEEN 20 AND 2000 THEN RAISE EXCEPTION 'Invalid application'; END IF;
  IF EXISTS(SELECT 1 FROM public.organization_members m JOIN public.organizations o ON o.id=m.organization_id
    WHERE m.profile_id=owner AND lower(o.name)=lower(trim(business_name))) THEN RAISE EXCEPTION 'Partner already exists'; END IF;
  INSERT INTO public.organizations(name,slug,approval) VALUES(trim(business_name),'parceiro-'||gen_random_uuid()::text,'approved') RETURNING id INTO org;
  INSERT INTO public.organization_members(organization_id,profile_id,role) VALUES(org,owner,'owner');
  INSERT INTO public.partner_details(organization_id,business_type,contact_email,phone,location,description) VALUES(org,business_type::public.listing_category,trim(contact_email),trim(phone_number),trim(business_location),trim(business_description));
  INSERT INTO public.partner_applications(organization_id,submitted_by,status,notes) VALUES(org,owner,'approved','Registado pela administração') RETURNING id INTO application;
  INSERT INTO public.audit_logs(actor_id,organization_id,action,details) VALUES(actor,org,'partner.created',jsonb_build_object('application_id',application,'owner_id',owner));
  RETURN org;
END $$;
REVOKE ALL ON FUNCTION public.admin_create_partner(text,text,text,text,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_partner(text,text,text,text,text,text,text) TO authenticated;
