/**
 * Server-verified unlock for gated community reports.
 *
 * Security model: the full community report is fetched from the
 * `get-community-report` edge function, which verifies a recent
 * `community_leads` row matches the submitted {slug, email}. Only after
 * that server-side check does the full payload reach the browser.
 *
 * localStorage is used ONLY as a UI convenience cache (so returning
 * visitors don't see the gate again for 30 days), it never grants
 * access to data on its own.
 */
import { supabase } from "@/integrations/supabase/client";
import type { CommunityRecord } from "@/types/community";

const DATA_PREFIX = "echelon_community_unlock_v2_";
const TOKEN_PREFIX = "echelon_community_report_token_v3_";
const LEGACY_FLAG_PREFIX = "echelon_community_unlock_";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

interface CachedToken {
  expires: number;
  token: string;
}

function readToken(slug: string): string | null {
  try {
    localStorage.removeItem(DATA_PREFIX + slug); // never keep report contents in the browser
    const raw = localStorage.getItem(TOKEN_PREFIX + slug);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedToken;
    if (typeof parsed?.token !== "string" || typeof parsed.expires !== "number" || Date.now() > parsed.expires) {
      localStorage.removeItem(TOKEN_PREFIX + slug);
      return null;
    }
    return parsed.token;
  } catch {
    return null;
  }
}

/**
 * Re-verifies a remembered report link with the server on every visit.
 * Only the access token is stored locally; the report itself is returned
 * only while the server-side grant is still valid.
 */
export async function getCachedUnlock(slug: string): Promise<CommunityRecord | null> {
  if (typeof window === "undefined") return null;
  const token = readToken(slug);
  if (!token) return null;
  try {
    const { data, error } = await supabase.functions.invoke("get-community-report", {
      body: { slug, token },
    });
    if (error || !data?.community) {
      localStorage.removeItem(TOKEN_PREFIX + slug);
      return null;
    }
    return data.community as CommunityRecord;
  } catch {
    return null;
  }
}

export function clearLegacyUnlockFlag(slug: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LEGACY_FLAG_PREFIX + slug);
  } catch {
    /* ignore */
  }
}

export interface UnlockSubmission {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  community_name: string;
  interest?: string;
}

/**
 * Calls the get-community-report edge function. The function inserts a
 * community_lead and returns the full community row (including gated
 * columns), the gated data only ever reaches the browser through this
 * server-verified path.
 */
export async function requestReportEmail(
  slug: string,
  submission: UnlockSubmission,
): Promise<boolean> {
  try {
    const utm = getUtmParams();
    const { data, error } = await supabase.functions.invoke("get-community-report", {
      body: {
        slug,
        email: submission.email,
        first_name: submission.first_name,
        last_name: submission.last_name,
        phone: submission.phone,
        community_name: submission.community_name,
        interest: submission.interest ?? "",
        ...utm,
        referrer: typeof document !== "undefined" ? document.referrer || "" : "",
        page_url: typeof window !== "undefined" ? window.location.href : "",
        source_tag: `Community Report - ${submission.community_name}`,
      },
    });
    return !error && data?.emailed === true;
  } catch {
    return false;
  }
}

/** Reads ?report_token= from the URL and, if valid, unlocks the report. */
export async function redeemReportTokenFromUrl(slug: string): Promise<CommunityRecord | null> {
  if (typeof window === "undefined") return null;
  const url = new URL(window.location.href);
  const token = url.searchParams.get("report_token");
  if (!token) return null;
  url.searchParams.delete("report_token");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  try {
    const { data, error } = await supabase.functions.invoke("get-community-report", {
      body: { slug, token },
    });
    if (error || !data?.community) return null;
    const community = data.community as CommunityRecord;
    try {
      localStorage.setItem(TOKEN_PREFIX + slug, JSON.stringify({ expires: Date.now() + TTL_MS, token }));
      clearLegacyUnlockFlag(slug);
    } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent("echelon:community-unlocked", { detail: { slug, community } }));
    return community;
  } catch {
    return null;
  }
}

/** @deprecated report is now delivered by email; kept for compatibility. */
export async function fetchUnlockedReport(
  slug: string,
  submission: UnlockSubmission,
): Promise<CommunityRecord | null> {
  try {
    const utm = getUtmParams();
    const { data, error } = await supabase.functions.invoke("get-community-report", {
      body: {
        slug,
        email: submission.email,
        first_name: submission.first_name,
        last_name: submission.last_name,
        phone: submission.phone,
        community_name: submission.community_name,
        interest: submission.interest ?? "",
        ...utm,
        referrer: typeof document !== "undefined" ? document.referrer || "" : "",
        page_url: typeof window !== "undefined" ? window.location.href : "",
        source_tag: `Community Report - ${submission.community_name}`,
      },
    });
    if (error || !data?.community) return null;
    const community = data.community as CommunityRecord;
    try {
      clearLegacyUnlockFlag(slug);
      window.dispatchEvent(
        new CustomEvent("echelon:community-unlocked", {
          detail: { slug, community },
        }),
      );
    } catch {
      /* storage full or disabled, payload is still returned for in-memory use */
    }
    return community;
  } catch {
    return null;
  }
}

export function getUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((k) => {
    const v = params.get(k);
    if (v) out[k] = v;
  });
  return out;
}

// --- Legacy named exports retained so any straggling imports do not crash ---
// These are intentional no-ops; unlock state is now driven by getCachedUnlock.
export function isUnlocked(slug: string): boolean {
  return typeof window !== "undefined" && readToken(slug) !== null;
}

export function setUnlocked(_slug: string): void {
  /* deprecated: use fetchUnlockedReport which performs server verification */
}
