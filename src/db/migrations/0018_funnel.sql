-- Funil de medição: contagens agregadas por dia, sem dados pessoais.
CREATE TABLE IF NOT EXISTS public.funnel_daily (
  day date NOT NULL,
  event text NOT NULL CHECK (event IN ('search_performed','offer_viewed')),
  listing_key uuid NOT NULL,
  total integer NOT NULL DEFAULT 1,
  PRIMARY KEY (day, event, listing_key)
);
ALTER TABLE public.funnel_daily ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.funnel_daily FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.record_funnel_event(event_name text, target_listing uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE key uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
  IF event_name = 'offer_viewed' THEN
    SELECT l.id INTO key FROM public.listings l JOIN public.organizations o ON o.id=l.organization_id
      WHERE l.id=target_listing AND l.status='published' AND o.approval='approved';
    IF NOT FOUND THEN RETURN; END IF;
  ELSIF event_name IS DISTINCT FROM 'search_performed' THEN
    RETURN;
  END IF;
  INSERT INTO public.funnel_daily AS f(day,event,listing_key)
    VALUES((now() AT TIME ZONE 'Africa/Maputo')::date, event_name, key)
    ON CONFLICT(day,event,listing_key) DO UPDATE SET total=f.total+1;
END $$;
REVOKE ALL ON FUNCTION public.record_funnel_event(text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_funnel_event(text,uuid) TO anon, authenticated;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.admin_funnel_summary(period_days integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE since timestamptz; since_day date;
BEGIN
  IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'Administrator required'; END IF;
  IF period_days IS NULL OR period_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'Invalid period'; END IF;
  since_day := (now() AT TIME ZONE 'Africa/Maputo')::date - (period_days - 1);
  since := since_day::timestamp AT TIME ZONE 'Africa/Maputo';
  RETURN jsonb_build_object(
    'signups', (SELECT count(*) FROM auth.users u WHERE u.email_confirmed_at >= since),
    'searches', (SELECT coalesce(sum(total),0) FROM public.funnel_daily WHERE event='search_performed' AND day >= since_day),
    'offer_views', (SELECT coalesce(sum(total),0) FROM public.funnel_daily WHERE event='offer_viewed' AND day >= since_day),
    'applications', (SELECT count(*) FROM public.partner_applications WHERE created_at >= since),
    'requests', (SELECT count(*) FROM public.reservations WHERE created_at >= since),
    'confirmations', (SELECT count(*) FROM public.reservations WHERE created_at >= since AND status IN ('confirmed','completed'))
  );
END $$;
REVOKE ALL ON FUNCTION public.admin_funnel_summary(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_funnel_summary(integer) TO authenticated;
