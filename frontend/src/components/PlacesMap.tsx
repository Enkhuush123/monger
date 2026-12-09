"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import { Star, MapPin, ShieldCheck, ArrowUpRight, Utensils, X, Moon, Sun } from "lucide-react";

interface PlacesMapProps {
  places: any[];
  lang: "mn" | "ko" | "en" | "ja";
}

export default function PlacesMap({ places, lang }: PlacesMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const [selectedPlace, setSelectedPlace] = useState<any>(places?.[0] || null);
  const [mapStyle, setMapStyle] = useState<"dark" | "light">("dark");

  useEffect(() => {
    if (places && places.length > 0 && !selectedPlace) {
      setSelectedPlace(places[0]);
    }
  }, [places, selectedPlace]);

  useEffect(() => {
    let isCancelled = false;

    async function initMap() {
      if (!mapContainerRef.current) return;
      const L = (await import("leaflet")).default;
      if (isCancelled || !mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [47.9188, 106.9176],
          zoom: 13,
          zoomControl: true,
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(map);

        markersLayerRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
      }

      const layerGroup = markersLayerRef.current;
      if (!layerGroup) return;
      layerGroup.clearLayers();

      const validCoords: [number, number][] = [];

      places.forEach((place) => {
        const lat = typeof place.latitude === "number" ? place.latitude : 47.9188;
        const lng = typeof place.longitude === "number" ? place.longitude : 106.9176;
        validCoords.push([lat, lng]);

        const isHighlighted = Boolean(place.is_featured || place.is_verified);
        const bgColor = isHighlighted ? "#03C75A" : "#3b82f6";
        const glowColor = isHighlighted ? "rgba(3, 199, 90, 0.55)" : "rgba(59, 130, 246, 0.45)";

        const icon = L.divIcon({
          className: "monger-custom-pin",
          html: `
            <div style="
              position: relative;
              width: 34px;
              height: 34px;
              display: flex;
              align-items: center;
              justify-content: center;
              transform: translate(-50%, -50%);
            ">
              <span style="
                position: absolute;
                inset: 0;
                border-radius: 9999px;
                background: ${glowColor};
                filter: blur(5px);
              "></span>
              <span style="
                position: relative;
                width: 22px;
                height: 22px;
                border-radius: 9999px;
                background: ${bgColor};
                border: 2.5px solid #070b09;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #070b09;
                font-size: 10px;
                font-weight: 900;
                box-shadow: 0 4px 12px rgba(0,0,0,0.6);
                cursor: pointer;
              ">★</span>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const marker = L.marker([lat, lng], { icon });
        marker.on("click", () => {
          setSelectedPlace(place);
          mapInstanceRef.current?.panTo([lat, lng], { animate: true });
        });
        marker.addTo(layerGroup);
      });

      if (validCoords.length > 1 && mapInstanceRef.current) {
        const bounds = L.latLngBounds(validCoords);
        mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      }
    }

    initMap();

    return () => {
      isCancelled = true;
    };
  }, [places]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const displayName = selectedPlace
    ? lang !== "mn" && selectedPlace.name_en
      ? selectedPlace.name_en
      : selectedPlace.name
    : "";
  const displayDesc = selectedPlace
    ? lang !== "mn" && selectedPlace.description_en
      ? selectedPlace.description_en
      : selectedPlace.description
    : "";

  return (
    <div
      className={`relative w-full h-[560px] sm:h-[640px] rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl bg-zinc-950 ${
        mapStyle === "dark" ? "monger-dark-map" : ""
      }`}
    >
      <style>{`
        .monger-dark-map .leaflet-tile-pane {
          filter: invert(100%) hue-rotate(180deg) brightness(92%) contrast(92%) saturate(85%);
        }
        .monger-dark-map .leaflet-control-zoom a {
          background-color: #090d0b !important;
          color: #03C75A !important;
          border-color: #27272a !important;
        }
        .monger-dark-map .leaflet-control-zoom a:hover {
          background-color: #18181b !important;
        }
        .monger-dark-map .leaflet-control-attribution {
          background: rgba(9, 13, 11, 0.75) !important;
          color: #71717a !important;
          font-size: 10px;
        }
        .monger-dark-map .leaflet-control-attribution a {
          color: #a1a1aa !important;
        }
      `}</style>
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Top Legend & Theme Toggle Pill */}
      <div className="absolute top-4 right-4 z-20 flex flex-wrap items-center gap-2">
        <div className="bg-zinc-950/90 backdrop-blur-xl border border-zinc-800 px-3.5 py-2 rounded-full flex items-center gap-3 text-[11px] font-bold text-zinc-300 shadow-xl">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#03C75A] inline-block" />
            SmartPlace ({places.filter((p) => p.is_verified || p.is_featured).length})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
            Бусад
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMapStyle((prev) => (prev === "dark" ? "light" : "dark"))}
          className="bg-zinc-950/90 hover:bg-zinc-900 backdrop-blur-xl border border-zinc-800 px-3.5 py-2 rounded-full flex items-center gap-1.5 text-[11px] font-bold text-zinc-200 shadow-xl transition"
        >
          {mapStyle === "dark" ? (
            <>
              <Moon size={13} className="text-[#03C75A]" /> Харанхуй
            </>
          ) : (
            <>
              <Sun size={13} className="text-amber-400" /> Энгийн
            </>
          )}
        </button>
      </div>

      {/* Floating Glass Preview Card */}
      {selectedPlace && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[420px] max-w-[calc(100%-2rem)] z-20 bg-zinc-950/92 backdrop-blur-2xl border border-zinc-700/80 rounded-3xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
          <button
            onClick={() => setSelectedPlace(null)}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-zinc-800/80 text-zinc-400 hover:text-white transition"
            aria-label="Хаах"
          >
            <X size={13} />
          </button>

          <div className="flex items-center gap-3.5">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-zinc-800 flex-shrink-0 border border-zinc-800">
              <img
                src={
                  selectedPlace.image_url ||
                  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80"
                }
                alt={displayName}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0 pr-5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black uppercase text-[#03C75A] bg-[#03C75A]/15 px-2 py-0.5 rounded">
                  {selectedPlace.category}
                </span>
                <span className="flex items-center gap-1 text-xs font-black text-amber-400">
                  <Star size={11} fill="currentColor" />
                  {Number(selectedPlace.rating || 5).toFixed(1)}
                </span>
                {selectedPlace.is_verified && (
                  <ShieldCheck size={13} className="text-blue-400" />
                )}
              </div>

              <h4 className="font-black text-sm text-white truncate mb-1">
                {displayName}
              </h4>
              <p className="text-[11px] text-zinc-400 truncate flex items-center gap-1 mb-1">
                <MapPin size={11} className="text-[#03C75A] flex-shrink-0" />
                {selectedPlace.address}
              </p>
              <p className="text-[11px] text-zinc-500 line-clamp-1">{displayDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-zinc-800/80">
            <Link
              href={`/places/${selectedPlace.id}`}
              className="flex items-center justify-center gap-1.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs py-2 rounded-xl transition"
            >
              Дэлгэрэнгүй <ArrowUpRight size={13} />
            </Link>
            <Link
              href={`/places/${selectedPlace.id}/menu`}
              className="flex items-center justify-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs py-2 rounded-xl border border-zinc-700 transition"
            >
              <Utensils size={13} /> 4 Хэлтэй Цэс
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
