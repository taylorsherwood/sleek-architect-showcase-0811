export const isTourWorkspace = (pathname: string) => /^\/(?:tour|admin)(?:\/|$)/i.test(pathname);
export const streetName = (address: string) => address.split(",")[0].trim();
export const showingCoordinates = (stops: { lng: number; lat: number }[]) => stops.map(stop => [stop.lng, stop.lat]);
export const driveLabel = (seconds: number | null | undefined) =>
  seconds != null && Number.isFinite(seconds) && seconds >= 0 ? `${Math.max(1, Math.ceil(seconds / 60))} min drive` : null;
export const numberedMapStops = <T extends { id: string; lat: number | null; lng: number | null }>(stops: T[]) =>
  stops.flatMap((stop, index) => stop.lat != null && stop.lng != null && Number.isFinite(stop.lat) && Number.isFinite(stop.lng)
    ? [{ id: stop.id, lat: stop.lat, lng: stop.lng, number: index + 1 }] : []);
export const formatTourStopFacts = (stop: { beds: number | null; baths: number | null; sqft: number | null }) => {
  const decimal = (value: number | null) => value == null ? "—" : String(value);
  const squareFeet = stop.sqft == null ? "—" : stop.sqft.toLocaleString("en-US");
  return `${decimal(stop.beds)} bd · ${decimal(stop.baths)} ba · ${squareFeet} sq ft`;
};