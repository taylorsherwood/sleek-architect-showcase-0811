// Returns the live off-market Echelon listings AFTER a valid lead submission.
// Keeps sensitive names/pricing/imagery out of the public client bundle.
//
// Contract:
//   POST { name, email, phone, consent: boolean }
//   200 -> { ok: true }  (listing details are emailed to the submitted address,
//          so only someone who controls that inbox receives them)
//   400 -> { error: "Invalid request" }

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type OffMarketProperty = {
  image: string;
  badge: string;
  name: string;
  subtitle: string;
  link: string;
};

// Server-only catalog. Never shipped to the browser bundle.
const OFFMARKET_LISTINGS: OffMarketProperty[] = [
  {
    image: "/__l5e/assets-v1/d1a1ee99-d079-41c4-8a24-29168144a1c4/overlook-pass.jpg",
    badge: "COMING SOON",
    name: "Overlook Pass",
    subtitle: "7.9 acres · 9,800 SF · $9,800,000",
    link: "/contact",
  },
  {
    image: "/__l5e/assets-v1/0a452b99-d631-406a-b169-0be49d92b13c/horseshoe-bay.avif",
    badge: "UNDER CONTRACT",
    name: "Horseshoe Bay",
    subtitle: "5,755 SF · $5,750,000",
    link: "/contact",
  },
  {
    image: "/__l5e/assets-v1/6f9e3a74-a9a4-45fc-b15d-70ec4378439a/falconhead.jpg",
    badge: "COMING SOON",
    name: "Falconhead",
    subtitle: "3,500 SF · $1,100,000",
    link: "/contact",
  },
];

const GMAIL_GATEWAY = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";
const HOST_EMAIL = "taylor@echelonpropertygroup.com";
const SITE = "https://www.echelonpropertygroup.com";

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
function b64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function buildEmail(to: string, name: string): string {
  const rows = OFFMARKET_LISTINGS.map((p) =>
    `<tr><td style="padding:14px 0;border-bottom:1px solid #e8e4dc;"><img src="${SITE}${p.image}" width="520" style="display:block;width:100%;max-width:520px;height:auto;margin-bottom:10px;" alt=""/><p style="margin:0;font-size:11px;letter-spacing:.2em;color:#b9a06c;">${escapeHtml(p.badge)}</p><p style="margin:4px 0;font-size:18px;color:#0C0F24;">${escapeHtml(p.name)}</p><p style="margin:0;font-size:14px;color:#555;">${escapeHtml(p.subtitle)}</p></td></tr>`
  ).join("");
  const html = `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#0C0F24;"><p>Hi ${escapeHtml(name)},</p><p>Here are the current off-market Echelon Property Group listings you requested.</p><table width="100%" cellpadding="0" cellspacing="0">${rows}</table><p style="margin-top:24px;">Reply to this email or visit <a href="${SITE}/contact">${SITE}/contact</a> to arrange a private showing.</p><p>Taylor Sherwood<br/>Echelon Property Group</p></div>`;
  const text = `Hi ${name},\n\nCurrent off-market Echelon Property Group listings:\n\n` +
    OFFMARKET_LISTINGS.map((p) => `${p.badge}: ${p.name}, ${p.subtitle}`).join("\n") +
    `\n\nReply to arrange a private showing.\nTaylor Sherwood, Echelon Property Group`;
  const boundary = `b_${crypto.randomUUID().replace(/-/g, "")}`;
  const raw = [
    `From: "Taylor Sherwood" <${HOST_EMAIL}>`,
    `To: <${to}>`,
    `Reply-To: <${HOST_EMAIL}>`,
    `Subject: Your off-market Echelon Property Group listings`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "", `--${boundary}`, `Content-Type: text/plain; charset="UTF-8"`, `Content-Transfer-Encoding: base64`, "", b64(text),
    "", `--${boundary}`, `Content-Type: text/html; charset="UTF-8"`, `Content-Transfer-Encoding: base64`, "", b64(html),
    "", `--${boundary}--`, "",
  ].join("\r\n");
  return b64(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function isValidLead(body: unknown): body is { name: string; email: string; phone: string; consent: boolean } {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  const name = typeof b.name === "string" ? b.name.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim() : "";
  const phone = typeof b.phone === "string" ? b.phone.replace(/\D/g, "") : "";
  if (name.length < 2 || name.length > 200) return false;
  if (!EMAIL_RE.test(email) || email.length > 255) return false;
  if (phone.length < 7 || phone.length > 20) return false;
  if (b.consent !== true) return false;
  return true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (!isValidLead(payload)) {
    return new Response(JSON.stringify({ error: "Invalid request" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Persist the lead before releasing the gated listing data. Without this
  // write the gate would be cosmetic — a syntactically valid but fabricated
  // submission could pull the listings without any CRM trail.
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("[offmarket-listings] missing Supabase env");
    return new Response(JSON.stringify({ error: "Service unavailable" }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("cf-connecting-ip") ||
    null;
  const userAgent = req.headers.get("user-agent") || null;
  const referer = req.headers.get("referer") || null;

  const insertRes = await fetch(`${supabaseUrl}/rest/v1/leads`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      message: "Off-market listings unlock request",
      source: "Off-Market Listings Gate",
      page_url: referer,
      referrer: referer,
      user_agent: userAgent,
      extra: { consent: true, client_ip: clientIp },
      zapier_status: "skipped",
    }),
  });

  if (!insertRes.ok) {
    await insertRes.text().catch(() => "");
    console.error(`[offmarket-listings] DB insert failed status=${insertRes.status}`);
    return new Response(JSON.stringify({ error: "Lead could not be saved" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const gmailKey = Deno.env.get("GOOGLE_MAIL_API_KEY");
  if (!lovableKey || !gmailKey) {
    console.error("[offmarket-listings] missing mail credentials");
    return new Response(JSON.stringify({ error: "Service unavailable" }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  // Email addresses cannot contain whitespace/control characters (EMAIL_RE), so
  // the To header is safe; names are stripped of control characters.
  // eslint-disable-next-line no-control-regex
  const safeName = payload.name.replace(/[\x00-\x1F\x7F]+/g, " ").trim();
  const mailRes = await fetch(`${GMAIL_GATEWAY}/users/me/messages/send`, {
    method: "POST",
    headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": gmailKey, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: buildEmail(payload.email.trim(), safeName) }),
  });
  if (!mailRes.ok) {
    console.error(`[offmarket-listings] gmail failed status=${mailRes.status}`);
    await mailRes.text().catch(() => "");
    return new Response(JSON.stringify({ error: "Email could not be sent" }), {
      status: 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
