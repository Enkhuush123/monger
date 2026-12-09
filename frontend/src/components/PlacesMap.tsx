"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import {
  Star,
  MapPin,
  ShieldCheck,
  ArrowUpRight,
  Utensils,
  X,
  Moon,
  Sun,
  Satellite,
  Mountain,
  LocateFixed,
  Car,
  Footprints,
  Bike,
  Navigation,
  ExternalLink,
  Loader2,
} from "lucide-react";

type MapStyle = "dark" | "street" | "satellite" | "terrain";
type TravelMode = "car" | "foot" | "bike";

interface PlacesMapProps {
  places: any[];
  lang: "mn" | "ko" | "en" | "ja";
  compact?: boolean;
}

interface RouteInfo {
  distanceMeters: number;
  durationSeconds: number;
  mode: TravelMode;
  isFallback?: boolean;
}

const DEFAULT_ORIGIN = {
  lat: 47.9188,
  lng: 106.9176,
  isGps: false,
};

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} м`;
  return `${(meters / 1000).toFixed(1)} км`;
}

function formatDuration(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `${mins} мин`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} ц ${rem} мин` : `${hrs} цаг`;
}

export default function PlacesMap({ places, lang, compact = false }: PlacesMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerGroupRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const userLayerRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);

  const [selectedPlace, setSelectedPlace] = useState<any>(places?.[0] || null);
  const [mapStyle, setMapStyle] = useState<MapStyle>("dark");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; isGps: boolean } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState("");
  const [travelMode, setTravelMode] = useState<TravelMode>("car");
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [routingLoading, setRoutingLoading] = useState(false);

  useEffect(() => {
    if (places && places.length > 0 && !selectedPlace) {
      setSelectedPlace(places[0]);
    }
  }, [places, selectedPlace]);

  // Draw or clear user marker on map
  const drawUserMarker = useCallback(async (loc: { lat: number; lng: number; isGps: boolean }) => {
    if (!userLayerRef.current) return;
    const L = (await import("leaflet")).default;
    userLayerRef.current.clearLayers();

    const userIcon = L.divIcon({
      className: "monger-user-pin",
      html: `
        <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; transform: translate(-50%, -50%);">
          <span style="position: absolute; inset: 0; border-radius: 9999px; background: rgba(56, 189, 248, 0.45); animation: ping 1.6s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
          <span style="position: relative; width: 16px; height: 16px; border-radius: 9999px; background: #38bdf8; border: 3px solid #ffffff; box-shadow: 0 2px 10px rgba(0,0,0,0.6);"></span>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    const marker = L.marker([loc.lat, loc.lng], { icon: userIcon });
    marker.bindTooltip(loc.isGps ? "Таны байршил (GPS)" : "Төв цэг: Сүхбаатарын талбай", {
      direction: "top",
      offset: [0, -10],
    });
    marker.addTo(userLayerRef.current);
  }, []);

  // Resolve browser GPS or graceful Sukhbaatar Square fallback
  const resolveOrigin = useCallback((): Promise<{ lat: number; lng: number; isGps: boolean }> => {
    return new Promise((resolve) => {
      if (userLocation) {
        resolve(userLocation);
        return;
      }
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setUserLocation(DEFAULT_ORIGIN);
        setLocationNotice("Таны төхөөрөмж GPS дэмжихгүй тул Сүхбаатарын талбайгаас тооцооллоо.");
        drawUserMarker(DEFAULT_ORIGIN);
        resolve(DEFAULT_ORIGIN);
        return;
      }

      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const gpsLoc = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            isGps: true,
          };
          setUserLocation(gpsLoc);
          setLocationNotice("Таны одоогийн байршил (GPS) амжилттай тогтоогдлоо.");
          setLocating(false);
          drawUserMarker(gpsLoc);
          mapInstanceRef.current?.panTo([gpsLoc.lat, gpsLoc.lng], { animate: true });
          resolve(gpsLoc);
        },
        () => {
          setUserLocation(DEFAULT_ORIGIN);
          setLocationNotice("GPS зөвшөөрөөгүй тул Сүхбаатарын талбайгаас тооцооллоо.");
          setLocating(false);
          drawUserMarker(DEFAULT_ORIGIN);
          resolve(DEFAULT_ORIGIN);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }, [userLocation, drawUserMarker]);

  const handleLocateMe = async () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setUserLocation(DEFAULT_ORIGIN);
      setLocationNotice("GPS дэмжихгүй тул Сүхбаатарын талбайг сонголоо.");
      drawUserMarker(DEFAULT_ORIGIN);
      mapInstanceRef.current?.setView([DEFAULT_ORIGIN.lat, DEFAULT_ORIGIN.lng], 14);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const gpsLoc = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          isGps: true,
        };
        setUserLocation(gpsLoc);
        setLocationNotice("Таны байршил (GPS) шинэчлэгдлээ.");
        setLocating(false);
        drawUserMarker(gpsLoc);
        mapInstanceRef.current?.setView([gpsLoc.lat, gpsLoc.lng], 15, { animate: true });
      },
      () => {
        setUserLocation(DEFAULT_ORIGIN);
        setLocationNotice("GPS зөвшөөрөөгүй тул Сүхбаатарын талбайгаас тооцооллоо.");
        setLocating(false);
        drawUserMarker(DEFAULT_ORIGIN);
        mapInstanceRef.current?.setView([DEFAULT_ORIGIN.lat, DEFAULT_ORIGIN.lng], 14, { animate: true });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Fetch and draw route between origin and selectedPlace
  const calculateRoute = useCallback(
    async (place: any, mode: TravelMode) => {
      if (!place || !routeLayerRef.current || !mapInstanceRef.current) return;
      const destLat = typeof place.latitude === "number" ? place.latitude : 47.9188;
      const destLng = typeof place.longitude === "number" ? place.longitude : 106.9176;

      setRoutingLoading(true);
      const origin = await resolveOrigin();
      const L = (await import("leaflet")).default;
      routeLayerRef.current.clearLayers();

      const colorMap: Record<TravelMode, string> = {
        car: "#03C75A",
        foot: "#38bdf8",
        bike: "#f59e0b",
      };
      const routeColor = colorMap[mode];

      const profilePath =
        mode === "car"
          ? "routed-car"
          : mode === "foot"
          ? "routed-foot"
          : "routed-bike";

      const url = `https://routing.openstreetmap.de/${profilePath}/route/v1/driving/${origin.lng},${origin.lat};${destLng},${destLat}?overview=full&geometries=geojson`;

      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error("Routing failed");
        const data = await res.json();
        const route = data?.routes?.[0];
        if (!route?.geometry?.coordinates?.length) throw new Error("No coordinates");

        const latLngs: [number, number][] = route.geometry.coordinates.map(
          (c: [number, number]) => [c[1], c[0]]
        );

        // Glow underlayer + main polyline
        L.polyline(latLngs, {
          color: routeColor,
          weight: 9,
          opacity: 0.25,
        }).addTo(routeLayerRef.current);

        const mainLine = L.polyline(latLngs, {
          color: routeColor,
          weight: 4.5,
          opacity: 0.95,
          dashArray: mode === "foot" ? "8, 8" : undefined,
        }).addTo(routeLayerRef.current);

        setRouteInfo({
          distanceMeters: route.distance,
          durationSeconds: route.duration,
          mode,
          isFallback: false,
        });

        mapInstanceRef.current.fitBounds(mainLine.getBounds(), { padding: [70, 70], maxZoom: 16 });
      } catch {
        const dist = haversineMeters(origin.lat, origin.lng, destLat, destLng);
        const speedKmh = mode === "car" ? 25 : mode === "bike" ? 14 : 4.8;
        const estSeconds = (dist / 1000 / speedKmh) * 3600;

        const fallbackLine = L.polyline(
          [
            [origin.lat, origin.lng],
            [destLat, destLng],
          ],
          {
            color: routeColor,
            weight: 4,
            opacity: 0.85,
            dashArray: "6, 8",
          }
        ).addTo(routeLayerRef.current);

        setRouteInfo({
          distanceMeters: dist,
          durationSeconds: estSeconds,
          mode,
          isFallback: true,
        });

        mapInstanceRef.current.fitBounds(fallbackLine.getBounds(), { padding: [70, 70], maxZoom: 16 });
      } finally {
        setRoutingLoading(false);
      }
    },
    [resolveOrigin]
  );

  const clearRoute = () => {
    routeLayerRef.current?.clearLayers();
    setRouteInfo(null);
  };

  // Initialize Leaflet map once
  useEffect(() => {
    let isCancelled = false;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      const L = (await import("leaflet")).default;
      if (isCancelled || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [47.9188, 106.9176],
        zoom: 13,
        zoomControl: true,
      });

      tileLayerGroupRef.current = L.layerGroup().addTo(map);
      routeLayerRef.current = L.layerGroup().addTo(map);
      markersLayerRef.current = L.layerGroup().addTo(map);
      userLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    initMap();

    return () => {
      isCancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update tile layer when mapStyle changes
  useEffect(() => {
    let cancelled = false;
    async function applyTiles() {
      if (!tileLayerGroupRef.current) {
        setTimeout(() => {
          if (!cancelled && tileLayerGroupRef.current) applyTiles();
        }, 120);
        return;
      }
      const L = (await import("leaflet")).default;
      if (cancelled || !tileLayerGroupRef.current) return;

      tileLayerGroupRef.current.clearLayers();

      if (mapStyle === "satellite") {
        L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          {
            attribution: "Tiles &copy; Esri",
            maxZoom: 19,
          }
        ).addTo(tileLayerGroupRef.current);

        L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          {
            maxZoom: 19,
          }
        ).addTo(tileLayerGroupRef.current);
      } else if (mapStyle === "terrain") {
        L.tileLayer("https://tile.opentopomap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenTopoMap",
          maxZoom: 17,
        }).addTo(tileLayerGroupRef.current);
      } else {
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(tileLayerGroupRef.current);
      }
    }

    applyTiles();
    return () => {
      cancelled = true;
    };
  }, [mapStyle]);

  // Render place pins whenever places change
  useEffect(() => {
    let cancelled = false;
    async function renderPins() {
      if (!markersLayerRef.current || !mapInstanceRef.current) {
        setTimeout(() => {
          if (!cancelled && markersLayerRef.current) renderPins();
        }, 120);
        return;
      }
      const L = (await import("leaflet")).default;
      if (cancelled || !markersLayerRef.current) return;

      markersLayerRef.current.clearLayers();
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
            <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; transform: translate(-50%, -50%);">
              <span style="position: absolute; inset: 0; border-radius: 9999px; background: ${glowColor}; filter: blur(5px);"></span>
              <span style="position: relative; width: 24px; height: 24px; border-radius: 9999px; background: ${bgColor}; border: 2.5px solid #070b09; display: flex; align-items: center; justify-content: center; color: #070b09; font-size: 11px; font-weight: 900; box-shadow: 0 4px 12px rgba(0,0,0,0.65); cursor: pointer;">★</span>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const marker = L.marker([lat, lng], { icon });
        marker.bindTooltip(lang !== "mn" && place.name_en ? place.name_en : place.name, {
          direction: "top",
          offset: [0, -12],
        });
        marker.on("click", () => {
          setSelectedPlace(place);
          setRouteInfo(null);
          routeLayerRef.current?.clearLayers();
          mapInstanceRef.current?.panTo([lat, lng], { animate: true });
        });
        marker.addTo(markersLayerRef.current);
      });

      if (validCoords.length === 1 && mapInstanceRef.current) {
        mapInstanceRef.current.setView(validCoords[0], 15);
      } else if (validCoords.length > 1 && mapInstanceRef.current && !routeInfo) {
        const bounds = L.latLngBounds(validCoords);
        mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      }
    }

    renderPins();
    return () => {
      cancelled = true;
    };
  }, [places, lang, routeInfo]);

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

  const activeOrigin = userLocation || DEFAULT_ORIGIN;
  const destLat = selectedPlace && typeof selectedPlace.latitude === "number" ? selectedPlace.latitude : 47.9188;
  const destLng = selectedPlace && typeof selectedPlace.longitude === "number" ? selectedPlace.longitude : 106.9176;
  const googleDirMode = travelMode === "car" ? "driving" : travelMode === "foot" ? "walking" : "bicycling";
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${activeOrigin.lat},${activeOrigin.lng}&destination=${destLat},${destLng}&travelmode=${googleDirMode}`;

  return (
    <div
      className={`relative w-full ${
        compact ? "h-[460px] sm:h-[520px]" : "h-[580px] sm:h-[660px]"
      } rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl bg-zinc-950 ${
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
        .leaflet-control-attribution {
          background: rgba(9, 13, 11, 0.78) !important;
          color: #71717a !important;
          font-size: 10px;
        }
        .leaflet-control-attribution a {
          color: #a1a1aa !important;
        }
      `}</style>
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Top Controls Bar: Map Layer Switcher & Locate Me */}
      <div className="absolute top-3 left-14 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          className="pointer-events-auto bg-zinc-950/90 hover:bg-zinc-900 backdrop-blur-xl border border-zinc-700/80 hover:border-sky-400/60 px-3.5 py-2 rounded-full flex items-center gap-1.5 text-[11px] font-extrabold text-sky-400 shadow-xl transition"
        >
          {locating ? <Loader2 size={13} className="animate-spin" /> : <LocateFixed size={13} />}
          {locating ? "Хайж байна..." : "Миний байршил"}
        </button>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1 bg-zinc-950/90 backdrop-blur-xl border border-zinc-800 p-1 rounded-full shadow-xl">
          <button
            type="button"
            onClick={() => setMapStyle("dark")}
            className={`px-3 py-1.5 rounded-full flex items-center gap-1 text-[11px] font-bold transition ${
              mapStyle === "dark" ? "bg-[#03C75A] text-black" : "text-zinc-300 hover:text-white"
            }`}
          >
            <Moon size={12} /> Харанхуй
          </button>
          <button
            type="button"
            onClick={() => setMapStyle("street")}
            className={`px-3 py-1.5 rounded-full flex items-center gap-1 text-[11px] font-bold transition ${
              mapStyle === "street" ? "bg-[#03C75A] text-black" : "text-zinc-300 hover:text-white"
            }`}
          >
            <Sun size={12} /> Энгийн
          </button>
          <button
            type="button"
            onClick={() => setMapStyle("satellite")}
            className={`px-3 py-1.5 rounded-full flex items-center gap-1 text-[11px] font-bold transition ${
              mapStyle === "satellite" ? "bg-[#03C75A] text-black" : "text-zinc-300 hover:text-white"
            }`}
          >
            <Satellite size={12} /> Сансрын
          </button>
          <button
            type="button"
            onClick={() => setMapStyle("terrain")}
            className={`px-3 py-1.5 rounded-full flex items-center gap-1 text-[11px] font-bold transition ${
              mapStyle === "terrain" ? "bg-[#03C75A] text-black" : "text-zinc-300 hover:text-white"
            }`}
          >
            <Mountain size={12} /> Газар зүй
          </button>
        </div>
      </div>

      {/* Location Notice Banner */}
      {locationNotice && (
        <div className="absolute top-16 left-14 z-20 bg-zinc-950/90 backdrop-blur-md border border-sky-500/30 text-sky-300 text-[10px] font-bold px-3 py-1.5 rounded-full shadow-lg">
          📍 {locationNotice}
        </div>
      )}

      {/* Floating Glass Preview & Directions Card */}
      {selectedPlace && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[440px] max-w-[calc(100%-2rem)] z-20 bg-zinc-950/92 backdrop-blur-2xl border border-zinc-700/80 rounded-3xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
          <button
            onClick={() => setSelectedPlace(null)}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-zinc-800/80 text-zinc-400 hover:text-white transition"
            aria-label="Хаах"
          >
            <X size={13} />
          </button>

          <div className="flex items-center gap-3.5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-zinc-800 flex-shrink-0 border border-zinc-800">
              <img
                src={selectedPlace.image_url || "/places/modern-nomads.webp"}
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
                {selectedPlace.is_verified && <ShieldCheck size={13} className="text-blue-400" />}
              </div>

              <h4 className="font-black text-sm text-white truncate mb-1">{displayName}</h4>
              <p className="text-[11px] text-zinc-400 truncate flex items-center gap-1 mb-1">
                <MapPin size={11} className="text-[#03C75A] flex-shrink-0" />
                {selectedPlace.address}
              </p>
              <p className="text-[11px] text-zinc-500 line-clamp-1">{displayDesc}</p>
            </div>
          </div>

          {/* Transport Modes & Route Info */}
          <div className="mt-3 pt-3 border-t border-zinc-800/80 space-y-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setTravelMode("car");
                  calculateRoute(selectedPlace, "car");
                }}
                className={`flex-1 py-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 border transition ${
                  travelMode === "car" && routeInfo
                    ? "bg-[#03C75A] text-black border-[#03C75A]"
                    : "bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border-zinc-700/80"
                }`}
              >
                <Car size={13} /> Машин
              </button>
              <button
                type="button"
                onClick={() => {
                  setTravelMode("foot");
                  calculateRoute(selectedPlace, "foot");
                }}
                className={`flex-1 py-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 border transition ${
                  travelMode === "foot" && routeInfo
                    ? "bg-sky-400 text-black border-sky-400"
                    : "bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border-zinc-700/80"
                }`}
              >
                <Footprints size={13} /> Алхах
              </button>
              <button
                type="button"
                onClick={() => {
                  setTravelMode("bike");
                  calculateRoute(selectedPlace, "bike");
                }}
                className={`flex-1 py-2 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 border transition ${
                  travelMode === "bike" && routeInfo
                    ? "bg-amber-400 text-black border-amber-400"
                    : "bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border-zinc-700/80"
                }`}
              >
                <Bike size={13} /> Дугуй
              </button>
            </div>

            {routingLoading && (
              <div className="flex items-center justify-center gap-2 py-2 text-xs text-[#03C75A] font-bold">
                <Loader2 size={14} className="animate-spin" /> Зам тооцоолж байна...
              </div>
            )}

            {routeInfo && !routingLoading && (
              <div className="flex items-center justify-between gap-2 bg-zinc-900/90 border border-zinc-700/70 rounded-xl px-3 py-2">
                <div className="flex items-center gap-2 text-xs">
                  <Navigation size={13} className="text-[#03C75A]" />
                  <span className="font-black text-white">{formatDistance(routeInfo.distanceMeters)}</span>
                  <span className="text-zinc-500">•</span>
                  <span className="font-extrabold text-[#03C75A]">
                    ~{formatDuration(routeInfo.durationSeconds)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-bold text-sky-400 hover:underline flex items-center gap-1"
                  >
                    Google Maps <ExternalLink size={10} />
                  </a>
                  <button
                    type="button"
                    onClick={clearRoute}
                    className="text-[10px] font-bold text-zinc-400 hover:text-white px-2 py-0.5 rounded bg-zinc-800"
                  >
                    Арилгах
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => calculateRoute(selectedPlace, travelMode)}
                className="flex items-center justify-center gap-1 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs py-2 rounded-xl transition"
              >
                <Navigation size={12} /> Зам заах
              </button>
              <Link
                href={`/places/${selectedPlace.id}`}
                className="flex items-center justify-center gap-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs py-2 rounded-xl border border-zinc-700 transition"
              >
                Дэлгэрэнгүй <ArrowUpRight size={12} />
              </Link>
              <Link
                href={`/places/${selectedPlace.id}/menu`}
                className="flex items-center justify-center gap-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs py-2 rounded-xl border border-zinc-700 transition"
              >
                <Utensils size={12} /> Цэс
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
