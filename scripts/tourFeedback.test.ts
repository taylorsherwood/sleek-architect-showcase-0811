import { expect, test } from "bun:test";
import { summarizeTourFeedback, formatStarAverage, feedbackTimeLabel } from "../src/lib/tourFeedback";
const stops = [{ id: "a", address: "1 First St" }, { id: "b", address: "2 Second St" }, { id: "c", address: "3 Third St" }, { id: "d", address: "4 Fourth St" }];
test("summary counts rated stops, averages their stars and ranks highest to lowest", () => {
  const summary = summarizeTourFeedback(stops, [{ stop_id: "a", rating: 3 }, { stop_id: "c", rating: 5 }, { stop_id: "d", rating: 4 }]);
  expect(summary.ratedStops).toBe(3);
  expect(summary.totalStops).toBe(4);
  expect(formatStarAverage(summary.average!)).toBe("4.0");
  expect(summary.ranked.map(stop => stop.id)).toEqual(["c", "d", "a"]);
  expect(summary.ranked[0].number).toBe(3);
});
test("stops with no rating are left out and an unrated tour has no average", () => {
  const summary = summarizeTourFeedback(stops, [{ stop_id: "b", rating: null }]);
  expect(summary.ratedStops).toBe(0);
  expect(summary.average).toBeNull();
  expect(summary.ranked).toEqual([]);
});
test("equal ratings keep itinerary order", () => {
  expect(summarizeTourFeedback(stops, [{ stop_id: "d", rating: 4 }, { stop_id: "b", rating: 4 }]).ranked.map(stop => stop.id)).toEqual(["b", "d"]);
});
test("feedback time says Left until the buyer edits it, then Updated", () => {
  expect(feedbackTimeLabel("2026-12-15T18:00:00Z", "2026-12-15T18:00:00Z")).toStartWith("Left ");
  expect(feedbackTimeLabel("2026-12-15T18:00:00Z", "2026-12-15T19:30:00Z")).toStartWith("Updated ");
});
