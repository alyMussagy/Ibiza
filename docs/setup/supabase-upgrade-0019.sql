-- Executar depois de 0018.
-- Os bilhetes passam a ser emitidos quando o parceiro confirma o pedido, também em eventos pagos.
-- O pagamento é combinado fora da plataforma: confirmar significa que o parceiro aceita a entrada.
CREATE OR REPLACE FUNCTION public.issue_free_tickets() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.status='confirmed' AND EXISTS(SELECT 1 FROM public.ticket_categories WHERE slot_id=NEW.slot_id) THEN
 INSERT INTO public.tickets(reservation_id,customer_id,ordinal) SELECT NEW.id,NEW.customer_id,n FROM generate_series(1,NEW.quantity) n ON CONFLICT(reservation_id,ordinal) DO NOTHING;
 END IF;RETURN NEW;
END;$$;
CREATE OR REPLACE FUNCTION public.check_in_ticket(qr_token text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE t public.tickets%ROWTYPE; r public.reservations%ROWTYPE;
BEGIN
 IF qr_token IS NULL OR length(qr_token)<>72 THEN RETURN 'invalid'; END IF;
 SELECT * INTO t FROM public.tickets WHERE token=qr_token;
 IF NOT FOUND THEN RETURN 'invalid'; END IF;
 SELECT * INTO r FROM public.reservations WHERE id=t.reservation_id FOR UPDATE;
 IF NOT EXISTS(SELECT 1 FROM public.organization_members m JOIN auth.users u ON u.id=m.profile_id JOIN public.organizations o ON o.id=m.organization_id WHERE m.organization_id=r.organization_id AND m.profile_id=auth.uid() AND m.role IN ('owner','manager','scanner') AND u.email_confirmed_at IS NOT NULL AND o.approval='approved') THEN RETURN 'invalid'; END IF;
 IF r.status<>'confirmed' OR r.starts_at>clock_timestamp()+interval '2 hours' OR r.ends_at<=clock_timestamp() THEN RETURN 'inactive'; END IF;
 SELECT * INTO t FROM public.tickets WHERE id=t.id FOR UPDATE;
 IF t.checked_in_at IS NOT NULL THEN RETURN 'used'; END IF;
 UPDATE public.tickets SET checked_in_at=clock_timestamp(),checked_in_by=auth.uid() WHERE id=t.id;
 INSERT INTO public.audit_logs(actor_id,organization_id,action,details) VALUES(auth.uid(),r.organization_id,'ticket.checked_in',jsonb_build_object('ticket_id',t.id,'reservation_id',r.id));
 RETURN 'accepted';
END;$$;
