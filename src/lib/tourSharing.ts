export const TOUR_SITE = "https://www.echelonpropertygroup.com";
export const TOUR_SHARE_TITLE = "Your home tour with Echelon Property Group";
export const tourSharePath = (slug: string) => `/tour/${encodeURIComponent(slug)}/index.html`;
export const tourShareUrl = (slug: string) => `${TOUR_SITE}${tourSharePath(slug)}`;
export const tourShareImageUrl = (slug: string) => `${TOUR_SITE}/tour/${encodeURIComponent(slug)}/share.jpg`;
export const homeCount = (count: number) => `${count} ${count === 1 ? "home" : "homes"}`;

export interface ShareStop { id: string; display_order: number; photo_url: string | null }
export interface ShareAgent { full_name: string; headshot_url: string | null }
export interface ShareTour { id: string; slug: string; status: string; archived: boolean; agent_id?: string | null; tour_stops: ShareStop[]; tour_agent_profiles?: ShareAgent | null }
export const shareAgentName = (tour: Pick<ShareTour, "tour_agent_profiles">) => tour.tour_agent_profiles?.full_name?.trim() || "Taylor Sherwood";
export const firstTourPhoto = (stops: ShareStop[]) =>
  [...stops].sort((a, b) => a.display_order - b.display_order || a.id.localeCompare(b.id))[0]?.photo_url || null;
export const canShareTour = (tour: Pick<ShareTour, "status" | "archived">) => tour.status === "published" && !tour.archived;
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]!));

export function tourShareHtml(template: string, tour: ShareTour, hasImage: boolean) {
  const url = tourShareUrl(tour.slug);
  const description = `${homeCount(tour.tour_stops.length)}, selected by ${shareAgentName(tour)}. Echelon Property Group.`;
  const image = hasImage ? tourShareImageUrl(tour.slug) : null;
  let head = template.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
  head = head.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/<meta\b[^>]*(?:name|property)=["'](?:description|robots|og:[^"']*|twitter:[^"']*)["'][^>]*>/gi, "")
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, "")
    .replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");
  const meta = (key: string, value: string, property = false) => `<meta data-rh="true" ${property ? "property" : "name"}="${key}" content="${escapeHtml(value)}">`;
  const body = template.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || "";
  const scripts = body.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi)?.join("\n") || "";
  return `<!doctype html><html lang="en"><head>${head}<title data-rh="true">${TOUR_SHARE_TITLE}</title>
${meta("description", description)}${meta("robots", "noindex, nofollow")}
<link data-rh="true" rel="canonical" href="${url}">
${meta("og:title", TOUR_SHARE_TITLE, true)}${meta("og:description", description, true)}${meta("og:url", url, true)}${meta("og:type", "website", true)}${meta("og:site_name", "Echelon Property Group", true)}
${meta("twitter:card", image ? "summary_large_image" : "summary")}${meta("twitter:title", TOUR_SHARE_TITLE)}${meta("twitter:description", description)}
${image ? `${meta("og:image", image, true)}${meta("og:image:width", "1200", true)}${meta("og:image:height", "630", true)}${meta("og:image:type", "image/jpeg", true)}${meta("og:image:alt", `First tour property with ${shareAgentName(tour)}, Echelon Property Group`, true)}${meta("twitter:image", image)}` : ""}
</head><body><div id="root"></div>${scripts}</body></html>`;
}