export const SHOWING_TIMES = Array.from({ length: 49 }, (_, index) => {
  const hour = 8 + Math.floor(index / 4);
  const minute = (index % 4) * 15;
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
});

export const showingMinutes = (value: string | null): number => {
  if (!value) return Infinity;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return Infinity;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  if (minute > 59 || hour > (match[3] ? 12 : 23) || (match[3] && hour === 0)) return Infinity;
  if (match[3]) hour = hour % 12 + (match[3].toUpperCase() === "PM" ? 12 : 0);
  return hour * 60 + minute;
};

export const sortShowingStops = <T extends { showing_date: string | null; arrival_time: string | null; display_order: number }>(stops: T[], tourDate: string | null): T[] =>
  [...stops].sort((a, b) => {
    const aTime = showingMinutes(a.arrival_time);
    const bTime = showingMinutes(b.arrival_time);
    if (!Number.isFinite(aTime)) return Number.isFinite(bTime) ? 1 : 0;
    if (!Number.isFinite(bTime)) return -1;
    const dateOrder = (a.showing_date || tourDate || "9999-12-31").localeCompare(b.showing_date || tourDate || "9999-12-31");
    return dateOrder || aTime - bTime;
  }).map((stop, display_order) => ({ ...stop, display_order }));