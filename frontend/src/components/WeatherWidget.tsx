"use client";

import { useEffect, useState } from "react";
import {
  CloudSun,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Wind,
  Droplets,
  Thermometer,
} from "lucide-react";

interface CityCoord {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

const CITIES: CityCoord[] = [
  { id: "ub", name: "Улаанбаатар", lat: 47.9188, lng: 106.9176 },
  { id: "darkhan", name: "Дархан", lat: 49.4867, lng: 105.9228 },
  { id: "erdenet", name: "Эрдэнэт", lat: 49.0278, lng: 104.0444 },
  { id: "khovsgol", name: "Хөвсгөл", lat: 50.4272, lng: 100.1625 },
];

function describeWeatherCode(code: number): {
  label: string;
  kind: "sun" | "partly" | "cloud" | "fog" | "rain" | "snow" | "storm";
} {
  if (code === 0) return { label: "Цэлмэг", kind: "sun" };
  if (code === 1 || code === 2) return { label: "Бага зэрэг үүлтэй", kind: "partly" };
  if (code === 3) return { label: "Үүлэрхэг", kind: "cloud" };
  if (code === 45 || code === 48) return { label: "Манантай", kind: "fog" };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { label: "Бороотой", kind: "rain" };
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return { label: "Цас орно", kind: "snow" };
  if (code >= 95) return { label: "Аянга цахилгаантай", kind: "storm" };
  return { label: "Бага зэрэг үүлтэй", kind: "partly" };
}

function WeatherIcon({ kind, size = 24 }: { kind: string; size?: number }) {
  switch (kind) {
    case "sun":
      return <Sun size={size} className="text-amber-400" />;
    case "partly":
      return <CloudSun size={size} className="text-[#03C75A]" />;
    case "cloud":
      return <Cloud size={size} className="text-zinc-300" />;
    case "fog":
      return <CloudFog size={size} className="text-zinc-400" />;
    case "rain":
      return <CloudRain size={size} className="text-sky-400" />;
    case "snow":
      return <CloudSnow size={size} className="text-sky-200" />;
    case "storm":
      return <CloudLightning size={size} className="text-amber-300" />;
    default:
      return <CloudSun size={size} className="text-[#03C75A]" />;
  }
}

export default function WeatherWidget() {
  const [cityId, setCityId] = useState<string>("ub");
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const selectedCity = CITIES.find((c) => c.id === cityId) || CITIES[0];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const apiPath = `/api/weather?lat=${selectedCity.lat}&lng=${selectedCity.lng}`;
    const directUrl = `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.lat}&longitude=${selectedCity.lng}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FUlaanbaatar&forecast_days=4`;

    fetch(apiPath)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("API fallback"))))
      .catch(() => fetch(directUrl).then((r) => (r.ok ? r.json() : null)))
      .then((data) => {
        if (!cancelled && data?.current) {
          setWeather(data);
        }
        if (!cancelled) setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCity.lat, selectedCity.lng]);

  const hasData = Boolean(weather?.current);
  const currentTemp = hasData ? `${Math.round(weather.current.temperature_2m)}°C` : "--°C";
  const apparentTemp = hasData ? `${Math.round(weather.current.apparent_temperature)}°` : "--";
  const humidity = hasData ? `${weather.current.relative_humidity_2m}%` : "--";
  const windMs = hasData ? `${(weather.current.wind_speed_10m / 3.6).toFixed(1)} м/с` : "--";
  const currentMeta = hasData
    ? describeWeatherCode(weather.current.weather_code ?? 1)
    : { label: "Ачааллаж байна...", kind: "partly" };

  const dayLabels = ["Маргааш", "+2 өдөр", "+3 өдөр"];
  const dailyForecast = [1, 2, 3].map((idx, i) => {
    const maxT = weather?.daily?.temperature_2m_max?.[idx];
    const minT = weather?.daily?.temperature_2m_min?.[idx];
    const code = weather?.daily?.weather_code?.[idx] ?? 1;
    return {
      label: dayLabels[i],
      max: maxT !== undefined ? `${Math.round(maxT)}°` : "--",
      min: minT !== undefined ? `${Math.round(minT)}°` : "--",
      meta: describeWeatherCode(code),
    };
  });

  return (
    <div className="bg-zinc-900/70 backdrop-blur-xl p-6 rounded-3xl border border-zinc-800/80 shadow-xl relative overflow-hidden">
      <div className="absolute -right-4 -top-4 text-emerald-500/10 pointer-events-none">
        <CloudSun size={120} />
      </div>

      {/* Header & Live Badge */}
      <div className="flex items-center justify-between mb-3 relative z-10">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#03C75A] flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#03C75A] animate-pulse" />
          Шууд Цаг Агаар
        </span>
        <span className="text-[10px] font-mono text-zinc-500">
          {loading ? "Шинэчилж байна..." : "Open-Meteo Шууд"}
        </span>
      </div>

      {/* City Pills */}
      <div className="flex flex-wrap gap-1.5 mb-4 relative z-10">
        {CITIES.map((city) => (
          <button
            key={city.id}
            type="button"
            onClick={() => setCityId(city.id)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
              cityId === city.id
                ? "bg-[#03C75A] text-black shadow-sm shadow-[#03C75A]/30"
                : "bg-zinc-950/80 text-zinc-400 hover:text-white border border-zinc-800"
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      {/* Current Weather Main Display */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div>
          <p className="text-4xl font-black text-white tracking-tighter">{currentTemp}</p>
          <p className="text-emerald-400 font-bold text-xs mt-1">{currentMeta.label}</p>
        </div>
        <div className="w-14 h-14 rounded-2xl bg-zinc-950/70 border border-zinc-800 flex items-center justify-center">
          <WeatherIcon kind={currentMeta.kind} size={30} />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 mb-4 py-2.5 px-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 text-[10px] relative z-10">
        <div className="flex flex-col items-center text-center">
          <Thermometer size={12} className="text-[#03C75A] mb-0.5" />
          <span className="text-zinc-500">Мэдрэгдэх</span>
          <span className="font-black text-zinc-200">{apparentTemp}</span>
        </div>
        <div className="flex flex-col items-center text-center border-x border-zinc-800">
          <Wind size={12} className="text-sky-400 mb-0.5" />
          <span className="text-zinc-500">Салхи</span>
          <span className="font-black text-zinc-200">{windMs}</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <Droplets size={12} className="text-blue-400 mb-0.5" />
          <span className="text-zinc-500">Чийгшил</span>
          <span className="font-black text-zinc-200">{humidity}</span>
        </div>
      </div>

      {/* 3-Day Forecast Strip */}
      <div className="grid grid-cols-3 gap-2 relative z-10">
        {dailyForecast.map((day) => (
          <div
            key={day.label}
            className="bg-zinc-950/50 border border-zinc-800/70 rounded-xl p-2 text-center flex flex-col items-center"
          >
            <span className="text-[10px] text-zinc-500 font-bold mb-1">{day.label}</span>
            <WeatherIcon kind={day.meta.kind} size={16} />
            <span className="text-[11px] font-black text-white mt-1">
              {day.max} <span className="text-zinc-500 font-medium">/ {day.min}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
