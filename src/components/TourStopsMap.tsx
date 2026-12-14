import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN =
  "pk.eyJ1IjoidHNoZXJ3b29kIiwiYSI6ImNtbmY4aHgxODA2N3cycHEyMjdkdHNlbmQifQ.hx2cAV-r1oFxK03uouKCJQ";
const MAPBOX_STYLE = "mapbox://styles/tsherwood/cmnmnxfa5004c01s51d1h1rws";

export interface TourMapStop {
  id: string;
  lat: number;
  lng: number;
}

const TourStopsMap = ({ stops, height = 320 }: { stops: TourMapStop[]; height?: number }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: MAPBOX_STYLE,
      center: [-97.7431, 30.2672],
      zoom: 10,
      scrollZoom: false,
      attributionControl: true,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    map.on("load", () => setReady(true));

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = [];
      setReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    const placed = stops.filter(
      (stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lng),
    );

    placed.forEach((stop, index) => {
      const element = document.createElement("div");
      element.className = "tour-map-pin";
      element.textContent = String(index + 1);
      markersRef.current.push(
        new mapboxgl.Marker({ element }).setLngLat([stop.lng, stop.lat]).addTo(map),
      );
    });

    if (placed.length === 1) {
      map.setCenter([placed[0].lng, placed[0].lat]);
      map.setZoom(13);
    } else if (placed.length > 1) {
      const bounds = new mapboxgl.LngLatBounds();
      placed.forEach((stop) => bounds.extend([stop.lng, stop.lat]));
      map.fitBounds(bounds, { padding: 56, maxZoom: 14 });
    }
  }, [stops, ready]);

  return (
    <div className="tour-map-frame" style={{ height }}>
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
};

export default TourStopsMap;
