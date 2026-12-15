import { test, expect } from "bun:test";
import { isTourWorkspace, driveLabel, numberedMapStops, showingCoordinates, formatTourStopFacts } from "../src/lib/tourPresentation";
test("map route starts at the first showing and contains only showing coordinates", () => {
  const showings = [{ lng: -97.8, lat: 30.5 }, { lng: -97.7, lat: 30.6 }];
  expect(showingCoordinates(showings)).toEqual([[-97.8, 30.5], [-97.7, 30.6]]);
  expect(showingCoordinates([])).toEqual([]);
});
test("tour and all admin paths suppress marketing popups, including share-file aliases", () => {
  for (const path of ["/tour/benai", "/tour/benai/index.html", "/admin", "/admin/tours", "/admin/login"]) expect(isTourWorkspace(path)).toBe(true);
  for (const path of ["/", "/buy", "/search", "/tours-and-travel", "/administration"]) expect(isTourWorkspace(path)).toBe(false);
});
test("map numbering preserves itinerary positions when a stop lacks coordinates", () => {
  expect(numberedMapStops([{ id: "a", lat: null, lng: null }, { id: "b", lat: 30, lng: -97 }])).toEqual([{ id: "b", lat: 30, lng: -97, number: 2 }]);
});
test("driving labels use returned durations and never invent missing estimates", () => {
  expect(driveLabel(480)).toBe("8 min drive");
  expect(driveLabel(481)).toBe("9 min drive");
  expect(driveLabel(null)).toBeNull();
  expect(driveLabel(NaN)).toBeNull();
});
test("stop cards always include beds, decimal baths and square feet", () => {
  expect(formatTourStopFacts({ beds: 4, baths: 2.5, sqft: 2760 })).toBe("4 bd · 2.5 ba · 2,760 sq ft");
  expect(formatTourStopFacts({ beds: 3, baths: 2, sqft: 1800 })).toBe("3 bd · 2 ba · 1,800 sq ft");
  expect(formatTourStopFacts({ beds: null, baths: null, sqft: null })).toBe("— bd · — ba · — sq ft");
});