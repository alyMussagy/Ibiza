"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, LayerGroup, CircleMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Globe, MapPin, Navigation, Phone, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isSponsored, placeCategories, placePhotoUrl, type Place } from "@/features/places/catalog";

const tiles = process.env.NEXT_PUBLIC_MAP_TILES_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const categoryOf = (value: string) => placeCategories.find((c) => c.value === value);
const directions = (p: Place) =>
  `https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}`;

export function PlaceMap({ places, today }: { places: Place[]; today: string }) {
  const [filter, setFilter] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const markers = useRef(new Map<string, CircleMarker>());
  const [ready, setReady] = useState(false);
  const visible = places.filter((p) => !filter || p.category === filter);

  useEffect(() => {
    let cancelled = false;
    void import("leaflet").then((L) => {
      if (cancelled || !box.current || map.current) return;
      const created = L.map(box.current, { scrollWheelZoom: false }).setView([-23.3, 35.4], 8);
      L.tileLayer(tiles, {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(created);
      map.current = created;
      layer.current = L.layerGroup().addTo(created);
      setReady(true);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void import("leaflet").then((L) => {
      if (!map.current || !layer.current) return;
      layer.current.clearLayers();
      markers.current.clear();
      const shown = places.filter((p) => !filter || p.category === filter);
      for (const place of shown) {
        const sponsored = isSponsored(place, today);
        // O conteúdo é construído com textContent: os nomes nunca são interpretados como HTML.
        const popup = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = place.name;
        const detail = document.createElement("p");
        detail.textContent = [sponsored ? "Patrocinado" : "", categoryOf(place.category)?.label, place.locality]
          .filter(Boolean)
          .join(" · ");
        const link = document.createElement("a");
        link.href = directions(place);
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = "Como chegar";
        popup.append(title, detail, link);
        const marker = L.circleMarker([place.latitude, place.longitude], {
          radius: sponsored ? 12 : 8,
          color: "#fff",
          weight: sponsored ? 4 : 2,
          fillColor: categoryOf(place.category)?.color ?? "#ed3153",
          fillOpacity: 1,
        }).bindPopup(popup);
        marker.addTo(layer.current);
        markers.current.set(place.id, marker);
      }
      if (shown.length)
        map.current.fitBounds(L.latLngBounds(shown.map((p) => [p.latitude, p.longitude])), { padding: [40, 40], maxZoom: 14 });
    });
  }, [ready, filter, places, today]);

  function show(place: Place) {
    map.current?.setView([place.latitude, place.longitude], 15);
    markers.current.get(place.id)?.openPopup();
    box.current?.scrollIntoView({ block: "center" });
  }

  return (
    <>
      <div className="map-filters" role="group" aria-label="Filtrar por tipo">
        <button type="button" aria-pressed={!filter} onClick={() => setFilter("")}>Tudo</button>
        {placeCategories
          .filter((c) => places.some((p) => p.category === c.value))
          .map((c) => (
            <button key={c.value} type="button" aria-pressed={filter === c.value} onClick={() => setFilter(c.value)}>
              <span className="map-dot" style={{ background: c.color }} aria-hidden="true" />
              {c.label}
            </button>
          ))}
      </div>
      <div ref={box} className="place-map" role="region" aria-label="Mapa de locais" />
      <div className="info-grid">
        {visible.map((place) => (
          <article key={place.id}>
            {isSponsored(place, today) && (
              <span className="status-badge"><Star size={14} aria-hidden="true" /> Patrocinado</span>
            )}
            {place.photo_path && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="place-image" src={placePhotoUrl(place.photo_path)} alt={place.name} loading="lazy" />
            )}
            <h2>{place.name}</h2>
            <p>{categoryOf(place.category)?.label} · {place.locality}</p>
            {place.description && <p>{place.description}</p>}
            {place.address && <p>{place.address}</p>}
            {place.opening_hours && <p>Horário: {place.opening_hours}</p>}
            <div className="account-links">
              <Button type="button" variant="outline" onClick={() => show(place)}>
                <MapPin size={18} aria-hidden="true" />
                Ver no mapa
              </Button>
              <Button asChild>
                <a href={directions(place)} target="_blank" rel="noreferrer">
                  <Navigation size={18} aria-hidden="true" />
                  Como chegar
                </a>
              </Button>
              {place.phone && (
                <Button asChild variant="outline">
                  <a href={`tel:${place.phone.replace(/[^+0-9]/g, "")}`}>
                    <Phone size={18} aria-hidden="true" />
                    Ligar
                  </a>
                </Button>
              )}
              {place.website && (
                <Button asChild variant="outline">
                  <a href={place.website} target="_blank" rel="noreferrer nofollow sponsored">
                    <Globe size={18} aria-hidden="true" />
                    Página
                  </a>
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
