import { expect, test } from "bun:test";
import sharp from "sharp";
import { canShareTour, firstTourPhoto, homeCount, tourShareHtml, tourShareUrl } from "../src/lib/tourSharing";
import { composeTourShareImage } from "./lib/tourShareImage";
const tour = { id: "test", slug: "sample-tour", status: "published", archived: false, tour_stops: [
  { id: "b", display_order: 1, photo_url: "https://example.com/second.jpg" },
  { id: "a", display_order: 0, photo_url: "https://example.com/first.jpg" },
] };
test("sharing uses the first property in display order, not the first available photo", () => {
  expect(firstTourPhoto(tour.tour_stops)).toBe("https://example.com/first.jpg");
  expect(firstTourPhoto([{ ...tour.tour_stops[1], photo_url: null }, tour.tour_stops[0]])).toBeNull();
});
test("only published and non-archived tours get sharing snapshots", () => {
  expect(canShareTour(tour)).toBe(true);
  expect(canShareTour({ ...tour, status: "draft" })).toBe(false);
  expect(canShareTour({ ...tour, archived: true })).toBe(false);
});
test("sharing metadata is branded, self-referencing, noindex and excludes buyer information", () => {
  const template = '<html><head><title>Old</title><meta property="og:image" content="old.jpg"><link rel="canonical" href="/"><script type="application/ld+json">{"name":"Old"}</script></head><body><div id="root">Old homepage</div><script type="module" src="/assets/app.js"></script></body></html>';
  const html = tourShareHtml(template, { ...tour, buyer_name: "PRIVATE BUYER", agent_note: "PRIVATE NOTE" } as typeof tour, true);
  expect(html).toContain('content="Your home tour with Echelon Property Group"');
  expect(html).toContain('content="2 homes, selected by Taylor Sherwood. Echelon Property Group."');
  expect(html).toContain(`href="${tourShareUrl(tour.slug)}"`);
  expect(html).toContain('content="noindex, nofollow"');
  expect(html).toContain('/tour/sample-tour/share.jpg');
  expect(html).not.toContain("PRIVATE BUYER");
  expect(html).not.toContain("PRIVATE NOTE");
  expect(html).not.toContain("Old");
  expect(html.match(/property="og:image"/g)).toHaveLength(1);
  expect(html).toContain('/assets/app.js');
});
test("sharing metadata uses the tour advisor", () => {
  const html = tourShareHtml('<head></head><body></body>', { ...tour, tour_agent_profiles: { full_name: "Heather Rupert", headshot_url: null } }, true);
  expect(html).toContain("selected by Heather Rupert");
  expect(html).toContain("First tour property with Heather Rupert");
});
test("a missing first photo never falls back to the general site sharing image", () => {
  expect(tourShareHtml('<head></head><body></body>', tour, false)).not.toContain('property="og:image"');
  expect(homeCount(1)).toBe("1 home");
  expect(homeCount(2)).toBe("2 homes");
});
test("share image is a compact 1200 by 630 JPEG", async () => {
  const photo = await sharp({ create: { width: 1200, height: 800, channels: 3, background: "#cccccc" } }).png().toBuffer();
  const portrait = await sharp({ create: { width: 300, height: 400, channels: 3, background: "#666666" } }).png().toBuffer();
  const image = await composeTourShareImage(photo, portrait, 5);
  const metadata = await sharp(image).metadata();
  expect(metadata.width).toBe(1200);
  expect(metadata.height).toBe(630);
  expect(metadata.format).toBe("jpeg");
  expect(image.length).toBeLessThan(500000);
});