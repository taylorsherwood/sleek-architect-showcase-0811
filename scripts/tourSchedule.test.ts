import { expect, test } from "bun:test";
import { SHOWING_TIMES, showingMinutes, sortShowingStops } from "../src/lib/tourSchedule";
const stop = (id: string, arrival_time: string | null, showing_date: string | null = null) => ({ id, arrival_time, showing_date, display_order: 0 });
test("showing dropdown runs from 8 AM to 8 PM inclusive in 15 minute increments", () => {
  expect(SHOWING_TIMES).toHaveLength(49);
  expect(SHOWING_TIMES[0]).toBe("8:00 AM");
  expect(SHOWING_TIMES[48]).toBe("8:00 PM");
  expect(SHOWING_TIMES).not.toContain("7:45 AM");
  expect(SHOWING_TIMES).not.toContain("8:15 PM");
  SHOWING_TIMES.forEach((time, index) => expect(showingMinutes(time)).toBe(480 + index * 15));
});
test("updated start times arrange properties chronologically", () => {
  const rows = [stop("late", "1:00 PM"), stop("early", "9:15 AM"), stop("middle", "12:00 PM")];
  expect(sortShowingStops(rows, null).map(s => s.id)).toEqual(["early", "middle", "late"]);
  rows[0].arrival_time = "8:30 AM";
  expect(sortShowingStops(rows, null).map(s => s.id)).toEqual(["late", "early", "middle"]);
});
test("showing dates take priority and missing dates inherit the tour date", () => {
  expect(sortShowingStops([stop("next-day", "8:00 AM", "2026-12-16"), stop("inherited", "1:00 PM"), stop("same-day", "9:00 AM", "2026-12-15")], "2026-12-15").map(s => s.id)).toEqual(["same-day", "inherited", "next-day"]);
});
test("unscheduled properties stay last and equal times preserve manual order", () => {
  expect(sortShowingStops([stop("blank", null), stop("b", "9:00 AM"), stop("a", "9:00 AM")], null).map(s => s.id)).toEqual(["b", "a", "blank"]);
});