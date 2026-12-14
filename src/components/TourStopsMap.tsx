import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const FALLBACK_TOKEN = "pk.eyJ1IjoidHNoZXJ3b29kIiwiYSI6ImNtbmY4aHgxODA2N3cycHEyMjdkdHNlbmQifQ.hx2cAV-r1oFxK03uouKCJQ";
export interface TourMapStop { id: string; lat: number; lng: number; number: number }
type Point = { lat: number; lng: number };
type Props = { stops: TourMapStop[]; height?: number; selectedId?: string; onSelect?: (id: string) => void; start?: Point | null; geometry?: { type: "LineString"; coordinates: number[][] } | null };

export default function TourStopsMap({ stops, height = 320, selectedId, onSelect, start, geometry }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<{ id: string; marker: mapboxgl.Marker; element: HTMLButtonElement }[]>([]);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const spreadMarkers = () => {
    const map = mapRef.current;
    if (!map) return;
    const items = markersRef.current.filter(item => item.id !== "start");
    const points = items.map(item => map.project(item.marker.getLngLat()));
    const parent = items.map((_,i) => i);
    const root = (i: number): number => parent[i] === i ? i : (parent[i] = root(parent[i]));
    for (let i=0;i<points.length;i++) for (let j=i+1;j<points.length;j++)
      if (Math.hypot(points[i].x-points[j].x,points[i].y-points[j].y)<40) parent[root(j)] = root(i);
    const groups = new Map<number, number[]>();
    items.forEach((_,i) => groups.set(root(i),[...(groups.get(root(i)) || []),i]));
    groups.forEach(group => {
      if (group.length === 1) { items[group[0]].marker.setOffset([0,0]); return; }
      const x = group.reduce((sum,i) => sum+points[i].x,0)/group.length;
      const y = group.reduce((sum,i) => sum+points[i].y,0)/group.length;
      const cols = Math.ceil(Math.sqrt(group.length)), rows = Math.ceil(group.length/cols);
      group.forEach((i,n) => items[i].marker.setOffset([x-points[i].x+(n%cols-(cols-1)/2)*42,y-points[i].y+(Math.floor(n/cols)-(rows-1)/2)*42]));
    });
  };
  useEffect(() => {
    if (!containerRef.current) return;
    setReady(false);
    mapboxgl.accessToken = import.meta.env.VITE_LOVABLE_CONNECTOR_MAPBOX_PUBLIC_TOKEN || FALLBACK_TOKEN;
    const map = new mapboxgl.Map({ container: containerRef.current, style: "mapbox://styles/mapbox/light-v11", center: [-97.7431, 30.2672], zoom: 10, scrollZoom: true, attributionControl: true });
    map.scrollZoom.setWheelZoomRate(1 / 450);
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    map.on("load", () => { setReady(true); setFailed(false); });
    map.on("error", () => setFailed(true));
    map.on("moveend", spreadMarkers);
    mapRef.current = map;
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(containerRef.current);
    return () => { observer.disconnect(); map.remove(); mapRef.current = null; markersRef.current = []; };
  }, []);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    markersRef.current.forEach(item => item.marker.remove());
    markersRef.current = [];
    stops.forEach(stop => {
      const element = document.createElement("button");
      element.type = "button"; element.className = "tour-map-pin"; element.textContent = String(stop.number);
      element.setAttribute("aria-label", `Map stop ${stop.number}`);
      element.setAttribute("aria-pressed", "false");
      element.onclick = () => selectRef.current?.(stop.id);
      const marker = new mapboxgl.Marker({ element }).setLngLat([stop.lng,stop.lat]).addTo(map);
      element.setAttribute("role", "button");
      markersRef.current.push({ id: stop.id, element, marker });
    });
    if (start) {
      const element = document.createElement("button"); element.type = "button"; element.className = "tour-map-pin tour-map-start"; element.textContent = "S"; element.title = "Starting location"; element.setAttribute("aria-label", "Tour starting location");
      const marker = new mapboxgl.Marker({ element }).setLngLat([start.lng,start.lat]).addTo(map);
      element.setAttribute("role", "button");
      markersRef.current.push({ id: "start", element, marker });
    }
    const points = [...stops, ...(start ? [start] : [])];
    if (points.length) {
      const bounds = new mapboxgl.LngLatBounds(); points.forEach(point => bounds.extend([point.lng,point.lat]));
      map.fitBounds(bounds,{ padding:48,maxZoom:14,duration:0 });
    }
    spreadMarkers();
  }, [stops, start, ready]);
  useEffect(() => {
    markersRef.current.forEach(item => { item.element.classList.toggle("is-selected",item.id === selectedId); item.element.setAttribute("aria-pressed",String(item.id === selectedId)); });
  }, [selectedId, stops, start, ready]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const coordinates = geometry?.coordinates || [...(start ? [[start.lng,start.lat]] : []),...stops.map(s => [s.lng,s.lat])];
    const data = { type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: coordinates.length > 1 ? coordinates : [] } };
    const source = map.getSource("tour-order") as mapboxgl.GeoJSONSource | undefined;
    if (source) source.setData(data);
    else {
      map.addSource("tour-order",{ type:"geojson",data });
      const ink = getComputedStyle(containerRef.current!).color;
      map.addLayer({ id:"tour-order-line",type:"line",source:"tour-order",layout:{ "line-cap":"round","line-join":"round" },paint:{ "line-color":ink,"line-width":2,"line-opacity":0.7 } });
    }
  }, [geometry, stops, start, ready]);
  return <div className="tour-map-frame" style={{ height }}><div ref={containerRef} className="h-full w-full" />{failed && !ready && <p className="tour-map-unavailable">Map unavailable. Use the directions links for your route.</p>}</div>;
}
