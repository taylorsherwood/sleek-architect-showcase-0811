import { readFile, mkdir, writeFile, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import { loadEnv } from "vite";
import portrait from "../src/assets/sell-taylor-portrait.webp.asset.json";
import { composeTourShareImage, unwrapWoff } from "./lib/tourShareImage";
import headFont from "../src/assets/fonts/EngelVoelkersHead_Rg.woff.asset.json";
import textFont from "../src/assets/fonts/EngelVoelkersText_Rg.woff.asset.json";
import { canShareTour, firstTourPhoto, TOUR_SITE, tourShareHtml, type ShareTour } from "../src/lib/tourSharing";

// Two files per tour, with a strict cap well below the platform's output limits.
const MAX_TOUR_PAGES = 200;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const env = { ...loadEnv("production", process.cwd(), "VITE_"), ...process.env };
const cloud = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;

async function readAsset(url: string, image = true) {
  const parsed = new URL(url, TOUR_SITE);
  const allowed = new Set([new URL(TOUR_SITE).hostname, "echelonpropertygroup.com", new URL(cloud!).hostname]);
  if (parsed.protocol !== "https:" || !allowed.has(parsed.hostname)) throw new Error("Unsupported tour image host");
  const response = await fetch(parsed, { signal: AbortSignal.timeout(20000), redirect: "error" });
  if (!response.ok || (image && !response.headers.get("content-type")?.startsWith("image/"))) throw new Error("Tour asset could not be loaded");
  if (Number(response.headers.get("content-length")) > MAX_IMAGE_BYTES) throw new Error("Tour image exceeds size limit");
  const reader = response.body!.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_IMAGE_BYTES) { await reader.cancel(); throw new Error("Tour image exceeds size limit"); }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

async function main() {
  if (!cloud || !key) throw new Error("Tour sharing requires the existing public Cloud configuration");
  const url = new URL(`${cloud}/rest/v1/tours`);
  // Use public access and select only sharing fields; never fetch buyer names or notes.
  url.search = new URLSearchParams({ select: "id,slug,status,archived,agent_id,tour_stops(id,display_order,photo_url),tour_agent_profiles(full_name,headshot_url)", status: "eq.published", archived: "eq.false", order: "id.asc", limit: String(MAX_TOUR_PAGES + 1) }).toString();
  const response = await fetch(url, { headers: { apikey: key }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Tour sharing query failed (${response.status})`);
  const tours = await response.json() as ShareTour[];
  if (tours.length > MAX_TOUR_PAGES) throw new Error(`Tour sharing exceeds ${MAX_TOUR_PAGES} published tours; archive unused tours before publishing`);
  const dist = path.resolve(process.env.TOUR_SHARE_OUT || "dist");
  const template = await readFile(path.join(dist, "index.html"), "utf8");
  const advisorCache = new Map<string, Buffer>();
  const fontDirectory = await mkdtemp(path.join(tmpdir(), "tour-share-fonts-"));
  let fonts: { head: string; text: string } | undefined;
  try {
  for (const tour of tours.filter(canShareTour)) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tour.slug)) throw new Error("Invalid tour sharing slug");
    const directory = path.join(dist, "tour", tour.slug);
    await mkdir(directory, { recursive: true });
    const photo = firstTourPhoto(tour.tour_stops);
    if (photo) {
      const advisorUrl = tour.tour_agent_profiles?.headshot_url || portrait.url;
      let advisor = advisorCache.get(advisorUrl);
      if (!advisor) {
        advisor = await readAsset(advisorUrl);
        advisorCache.set(advisorUrl, advisor);
      }
      if (!fonts) {
        fonts = { head: path.join(fontDirectory, "head.ttf"), text: path.join(fontDirectory, "text.ttf") };
        await writeFile(fonts.head, unwrapWoff(await readAsset(headFont.url, false)));
        await writeFile(fonts.text, unwrapWoff(await readAsset(textFont.url, false)));
      }
      const image = await composeTourShareImage(await readAsset(photo), advisor, tour.tour_stops.length, fonts, tour.tour_agent_profiles?.full_name || "Taylor Sherwood");
      await writeFile(path.join(directory, "share.jpg"), image);
    }
    await writeFile(path.join(directory, "index.html"), tourShareHtml(template, tour, !!photo));
  }
  } finally { await rm(fontDirectory, { recursive: true, force: true }); }
  console.log(`[tour-sharing] Generated ${tours.length} published tour previews; drafts and archived tours excluded.`);
}

main().catch(error => { console.error(`[tour-sharing] ${error.message}`); process.exitCode = 1; });