import "server-only";
import { after } from "next/server";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";

const bots = /bot|crawl|spider|slurp|preview|headless|facebookexternalhit/i;

/** Conta um passo do funil depois de a página ser enviada. Nunca bloqueia nem falha a página. */
export async function recordFunnelEvent(
  event: "search_performed" | "offer_viewed",
  listing: string | null = null,
) {
  const request = await headers();
  if (request.get("next-router-prefetch") || bots.test(request.get("user-agent") || "")) return;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return;
  // Cliente anónimo próprio: dentro de after() não se podem ler cookies.
  after(async () => {
    await createClient(url, key, { auth: { persistSession: false } }).rpc("record_funnel_event", { event_name: event, target_listing: listing });
  });
}
