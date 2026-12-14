import { expect, test } from "bun:test";
import { tourCopyDetails, tourStopCopies } from "../src/lib/tourDuplication";
import type { Tour, TourStop } from "../src/lib/tours";
test("duplicate tours begin as unarchived drafts and preserve tour details", () => {
  const source = { buyer_name:"Test buyer",status:"published",archived:true,tour_date:"2026-12-16",start_time:"9:00 AM",intro_message:"Personal intro" } as Tour;
  const copy = tourCopyDetails(source);
  expect(copy.status).toBe("draft"); expect(copy.archived).toBe(false);
  expect(copy.tour_date).toBe("2026-12-16"); expect(copy.start_time).toBe("9:00 AM");expect(copy.intro_message).toBe("Personal intro");
});
test("duplicate properties retain photos, dates, buyer and private notes without reusing IDs", () => {
  const stop = { id:"old",tour_id:"original",display_order:8,photo_url:"photo",showing_date:"2026-12-16",arrival_time:"9:15 AM",buyer_note:"Buyer note",agent_note:"Private note" } as TourStop;
  const copy = tourStopCopies([stop],"new-tour")[0];
  expect(copy.tour_id).toBe("new-tour"); expect(copy.display_order).toBe(0); expect(copy).not.toHaveProperty("id");
  expect(copy.photo_url).toBe("photo");expect(copy.showing_date).toBe("2026-12-16");expect(copy.agent_note).toBe("Private note");expect(copy.buyer_note).toBe("Buyer note");
});