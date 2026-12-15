export interface RatedFeedback { stop_id: string | null; rating: number | null }
export interface RankedStop { id: string; address: string; number: number; average: number; count: number }

/** Summarises star ratings per stop: stops rated, overall average and highest-to-lowest ranking. */
export const summarizeTourFeedback = (stops: { id: string; address: string }[], feedback: RatedFeedback[]) => {
  const ranked: RankedStop[] = stops.flatMap((stop, index) => {
    const ratings = feedback.filter(entry => entry.stop_id === stop.id && entry.rating != null).map(entry => entry.rating as number);
    if (!ratings.length) return [];
    return [{ id: stop.id, address: stop.address, number: index + 1, average: ratings.reduce((sum, value) => sum + value, 0) / ratings.length, count: ratings.length }];
  }).sort((a, b) => b.average - a.average || a.number - b.number);
  const average = ranked.length ? ranked.reduce((sum, stop) => sum + stop.average, 0) / ranked.length : null;
  return { ratedStops: ranked.length, totalStops: stops.length, average, ranked };
};

export const formatStarAverage = (value: number) => value.toFixed(1);

export const feedbackTimeLabel = (createdAt: string, updatedAt: string) => {
  const edited = new Date(updatedAt).getTime() - new Date(createdAt).getTime() > 1000;
  const when = new Date(edited ? updatedAt : createdAt).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  return `${edited ? "Updated" : "Left"} ${when}`;
};
