import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

const answer = z.union([z.string().max(3000), z.array(z.string().max(200)).max(20)]);
const schema = z.object({
  answers: z.record(z.string().regex(/^[a-z0-9_]{1,40}$/), answer)
    .refine(value => Object.keys(value).length <= 150, "Too many answers"),
  page_url: z.string().max(500).optional(),
});
const contact = z.object({
  b1_name: z.string().trim().min(1).max(120),
  b1_email: z.string().trim().email().max(255),
  b1_phone: z.string().trim().max(40).refine(value => value.replace(/\D/g, "").length >= 10),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);
  const raw = await req.text();
  if (raw.length > 100_000) return json({ ok: false, error: "Submission is too large." }, 413);
  let body: unknown = null;
  try { body = JSON.parse(raw); } catch { /* handled below */ }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ ok: false, error: "Some answers could not be read.", fields: parsed.error.flatten().fieldErrors }, 400);
  const who = contact.safeParse(parsed.data.answers);
  if (!who.success) return json({ ok: false, error: "Buyer 1 name, mobile and a valid email are required.", fields: who.error.flatten().fieldErrors }, 400);

  const url = Deno.env.get("SUPABASE_URL"), key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return json({ ok: false, error: "The questionnaire is temporarily unavailable." }, 503);
  const client = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await client.from("buyer_questionnaires").insert({
    buyer_name: who.data.b1_name,
    buyer_email: who.data.b1_email.toLowerCase(),
    buyer_phone: who.data.b1_phone,
    answers: parsed.data.answers,
    page_url: parsed.data.page_url ?? null,
    user_agent: (req.headers.get("user-agent") || "").slice(0, 500),
  }).select("id").single();
  if (error || !data) {
    console.error("[buyer-questionnaire] save failed", error?.code);
    return json({ ok: false, error: "Your answers could not be saved. Please try again." }, 500);
  }
  return json({ ok: true, id: data.id });
});
