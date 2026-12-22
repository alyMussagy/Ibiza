"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, CircleMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { parseCoordinates } from "@/features/places/catalog";

const tiles = process.env.NEXT_PUBLIC_MAP_TILES_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

/** Marca o local com um clique no mapa; também aceita as coordenadas coladas do Google Maps. */
export function LocationPicker({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<CircleMarker | null>(null);

  useEffect(() => {
    let cancelled = false;
    void import("leaflet").then((L) => {
      if (cancelled || !box.current || map.current) return;
      const start = parseCoordinates(initial);
      const created = L.map(box.current, { scrollWheelZoom: false }).setView(
        start ? [start.latitude, start.longitude] : [-23.85, 35.45],
        start ? 15 : 10,
      );
      L.tileLayer(tiles, {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(created);
      created.on("click", (e) => setValue(`${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`));
      map.current = created;
      setReady(true);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
  }, [initial]);

  useEffect(() => {
    if (!ready) return;
    void import("leaflet").then((L) => {
      const point = parseCoordinates(value);
      if (!map.current) return;
      marker.current?.remove();
      marker.current = point
        ? L.circleMarker([point.latitude, point.longitude], { radius: 10, color: "#fff", weight: 3, fillColor: "#e31c4b", fillOpacity: 1 }).addTo(map.current)
        : null;
      if (point && !map.current.getBounds().contains([point.latitude, point.longitude]))
        map.current.setView([point.latitude, point.longitude], 15);
    });
  }, [ready, value]);

  return (
    <>
      <p className="wide-field">Aproxima o mapa e clica no sítio exacto, ou cola as coordenadas do Google Maps.</p>
      <div ref={box} className="location-picker wide-field" role="region" aria-label="Escolher o ponto no mapa" />
      <label className="wide-field">
        Coordenadas
        <input name="coordinates" required value={value} onChange={(e) => setValue(e.target.value)} placeholder="-23.8535, 35.5472" />
      </label>
    </>
  );
}
