"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { DEFAULT_PLACES } from "@/lib/fallbackData";
import {
  Sparkles,
  Compass,
  Clock,
  Star,
  MapPin,
  ShieldCheck,
  Utensils,
  ArrowUpRight,
  Send,
  Wallet,
  Lightbulb,
} from "lucide-react";

type Lang = "mn" | "ko" | "en" | "ja";

const LANGUAGES: { code: Lang; name: string; flag: string }[] = [
  { code: "mn", name: "Монгол", flag: "🇲🇳" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
];

const STYLES = [
  { id: "all", label: { mn: "Бүх шилдэг", ko: "종합 추천", en: "All Highlights", ja: "王道コース" } },
  { id: "coffee", label: { mn: "Кофе & Ажил", ko: "카페 & 노마드", en: "Coffee & Work", ja: "カフェ巡り" } },
  { id: "food", label: { mn: "Хоол & Ресторан", ko: "맛집 탐방", en: "Food & Dining", ja: "グルメ" } },
  { id: "culture", label: { mn: "Соёл & Музей", ko: "역사 & 문화", en: "Culture & History", ja: "歴史・文化" } },
  { id: "nightlife", label: { mn: "Шөнийн амьдрал", ko: "야경 & 라운지", en: "Nightlife", ja: "ナイトライフ" } },
];

const QUICK_PROMPTS: Record<Lang, string[]> = {
  mn: [
    "Өнөөдөр Улаанбаатарт 1 өдрийн шилдэг маршрут зохио",
    "Чимээгүй ажиллах тухтай кофе шоп ба оройн ресторан",
    "Гадаадын зочин дагуулж явах VIP газрууд",
  ],
  ko: [
    "울란바토르 1일 핵심 여행 코스 추천해줘",
    "분위기 좋은 스페셜티 카페와 전통 맛집 코스",
    "야경이 멋진 5성급 라운지와 재즈바 추천",
  ],
  en: [
    "Best 1-day Ulaanbaatar highlights for first-time visitors",
    "Cozy specialty coffee spots + authentic Mongolian dinner",
    "Luxury hotels, panoramic skyline & live jazz evening",
  ],
  ja: [
    "ウランバートル1日王道観光モデルコース",
    "おしゃれなカフェと絶品モンゴル料理レストラン",
    "絶景ラウンジとジャズバーを楽しむ夜のプラン",
  ],
};

function buildFallbackPlan(lang: Lang, days: number, style: string, query: string) {
  const styleCategories: Record<string, string[]> = {
    all: ["attraction", "cafe", "restaurant", "hotel", "nightlife"],
    coffee: ["cafe", "attraction"],
    food: ["restaurant", "cafe"],
    culture: ["attraction", "restaurant"],
    nightlife: ["nightlife", "hotel", "restaurant"],
  };
  const cats = styleCategories[style] || styleCategories.all;
  let pool = [...DEFAULT_PLACES].sort(
    (a, b) => Number(b.is_featured) - Number(a.is_featured) || b.rating - a.rating
  );
  const preferred = pool.filter((p) => cats.includes(p.category));
  const rest = pool.filter((p) => !cats.includes(p.category));
  pool = [...preferred, ...rest];

  if (query.trim()) {
    const ql = query.toLowerCase();
    const matched = pool.filter(
      (p) =>
        p.name.toLowerCase().includes(ql) ||
        p.name_en.toLowerCase().includes(ql) ||
        p.description.toLowerCase().includes(ql)
    );
    if (matched.length > 0) {
      pool = [...matched, ...pool.filter((p) => !matched.includes(p))];
    }
  }

  const slots = ["09:30", "11:30", "13:30", "16:00", "19:30", "21:30"];
  const selected = pool.slice(0, Math.min(pool.length, Math.max(3, days * 3)));

  return {
    title:
      lang === "ko"
        ? "울란바토르 스마트 맞춤 여행 플랜 (Monger AI)"
        : lang === "en"
        ? "Curated Ulaanbaatar Smart Itinerary (Monger AI)"
        : lang === "ja"
        ? "ウランバートル・スマート観光プラン"
        : "Улаанбаатарын Ухаалаг Маршрут (Monger AI)",
    summary:
      lang === "ko"
        ? `${days}일 동안 가장 검증된 SmartPlace 명소 ${selected.length}곳을 연결했습니다.`
        : lang === "en"
        ? `${days}-day route connecting ${selected.length} top-rated verified places.`
        : lang === "ja"
        ? `${days}日間で厳選${selected.length}スポットを効率よく巡るコースです。`
        : `${days} өдрийн хугацаанд хамгийн өндөр үнэлгээтэй ${selected.length} газрыг холбосон маршрут.`,
    days,
    estimated_budget_mnt: days * 145000,
    tips: [
      lang === "ko"
        ? "각 매장의 4개 국어 QR 메뉴 버튼으로 가격을 미리 확인하세요."
        : "Газар бүрийн 4 хэлтэй QR цэсээр орж үнэ болон онцлох хоолыг урьдчилан хараарай.",
    ],
    stops: selected.map((place, idx) => ({
      day: Math.floor(idx / 3) + 1,
      time_slot: slots[idx % slots.length],
      label: place.category.toUpperCase(),
      reason: place.is_verified
        ? `SmartPlace Баталгаажсан • ★ ${place.rating.toFixed(1)}`
        : `★ ${place.rating.toFixed(1)}`,
      place,
    })),
  };
}

export default function ConciergePage() {
  const { lang, setLang, t } = useLanguage();
  const [days, setDays] = useState<number>(1);
  const [style, setStyle] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const generatePlan = async (customQuery?: string, customLang?: Lang, customDays?: number, customStyle?: string) => {
    const activeQuery = customQuery !== undefined ? customQuery : query;
    const activeLang = customLang || lang;
    const activeDays = customDays || days;
    const activeStyle = customStyle || style;

    setLoading(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/concierge/plan"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: activeQuery,
          lang: activeLang,
          days: activeDays,
          style: activeStyle,
        }),
      });
      if (!res.ok) throw new Error("Fallback");
      const data = await res.json();
      setPlan(data);
    } catch {
      setPlan(buildFallbackPlan(activeLang, activeDays, activeStyle, activeQuery));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generatePlan(query, lang, days, style);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    generatePlan();
  };

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-5xl mx-auto pt-28 pb-24 px-4 sm:px-6">
        {/* Hero */}
        <div className="relative bg-zinc-900/75 backdrop-blur-2xl border border-zinc-800 rounded-3xl p-6 sm:p-10 mb-8 shadow-2xl overflow-hidden">
          <div className="absolute -top-16 -right-16 w-72 h-72 bg-[#03C75A]/15 blur-3xl rounded-full pointer-events-none" />

          <div className="flex flex-wrap items-center justify-between gap-4 mb-5 relative z-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/25 px-3.5 py-1.5 rounded-full">
              <Sparkles size={13} /> {t.concierge.badge}
            </span>

            {/* Language Pills */}
            <div className="flex items-center gap-1.5 bg-zinc-950/90 p-1 rounded-2xl border border-zinc-800">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLang(l.code);
                    generatePlan(query, l.code, days, style);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    lang === l.code
                      ? "bg-[#03C75A] text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <span>{l.flag}</span>
                  <span className="hidden sm:inline">{l.name}</span>
                </button>
              ))}
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2 relative z-10">
            {t.concierge.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl mb-6 relative z-10">
            {t.concierge.sub}
          </p>

          {/* Controls */}
          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              {[1, 2, 3].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDays(d);
                    generatePlan(query, lang, d, style);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition ${
                    days === d
                      ? "bg-[#03C75A] text-black border-[#03C75A]"
                      : "bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  {d} {t.concierge.dayLabel}
                </button>
              ))}

              <span className="w-px h-6 bg-zinc-800 mx-1 hidden sm:inline-block" />

              {STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStyle(s.id);
                    generatePlan(query, lang, days, s.id);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    style === s.id
                      ? "bg-emerald-500/20 text-[#03C75A] border-[#03C75A]/50"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white"
                  }`}
                >
                  {s.label[lang]}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.concierge.inputPlaceholder}
                className="flex-1 px-4 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#03C75A]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-2xl transition shadow-lg shadow-[#03C75A]/20"
              >
                <Send size={14} />
                {loading ? t.concierge.generating : t.concierge.generateBtn}
              </button>
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_PROMPTS[lang].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setQuery(prompt);
                    generatePlan(prompt, lang, days, style);
                  }}
                  className="text-[11px] font-medium text-zinc-400 hover:text-[#03C75A] bg-zinc-950/80 border border-zinc-800 hover:border-[#03C75A]/40 px-3 py-1.5 rounded-full transition"
                >
                  💡 {prompt}
                </button>
              ))}
            </div>
          </form>
        </div>

        {/* Itinerary Output */}
        {plan && (
          <div className="space-y-6">
            <div className="bg-zinc-900/70 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white mb-1 flex items-center gap-2">
                  <Compass size={20} className="text-[#03C75A]" />
                  {plan.title}
                </h2>
                <p className="text-xs text-zinc-400">{plan.summary}</p>
              </div>
              <div className="bg-zinc-950 border border-zinc-800 px-4 py-3 rounded-2xl flex items-center gap-3 flex-shrink-0">
                <Wallet size={18} className="text-[#03C75A]" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-zinc-500 block">
                    {t.concierge.budgetLabel}
                  </span>
                  <span className="text-sm font-black text-white">
                    ~{(plan.estimated_budget_mnt || 145000).toLocaleString()} ₮
                  </span>
                </div>
              </div>
            </div>

            {plan.tips && plan.tips.length > 0 && (
              <div className="bg-emerald-950/20 border border-[#03C75A]/25 rounded-2xl p-4 space-y-1.5">
                {plan.tips.map((tip: string, idx: number) => (
                  <p key={idx} className="text-xs text-emerald-300 flex items-start gap-2">
                    <Lightbulb size={14} className="text-[#03C75A] flex-shrink-0 mt-0.5" />
                    {tip}
                  </p>
                ))}
              </div>
            )}

            {/* Stops Timeline */}
            <div className="space-y-4">
              {plan.stops?.map((stop: any, index: number) => {
                const pl = stop.place;
                const displayName = lang !== "mn" && pl.name_en ? pl.name_en : pl.name;
                return (
                  <div
                    key={`${pl.id}-${index}`}
                    className="bg-zinc-900/75 backdrop-blur-xl border border-zinc-800/80 hover:border-[#03C75A]/45 rounded-3xl p-5 flex flex-col md:flex-row items-stretch md:items-center gap-5 transition shadow-xl"
                  >
                    <div className="flex md:flex-col items-center md:items-start gap-2 md:w-28 flex-shrink-0">
                      <span className="text-[10px] font-black uppercase bg-[#03C75A] text-black px-2.5 py-0.5 rounded-full">
                        {t.concierge.dayLabel} {stop.day}
                      </span>
                      <span className="flex items-center gap-1 text-sm font-black text-white font-mono">
                        <Clock size={14} className="text-[#03C75A]" />
                        {stop.time_slot}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-500 uppercase">
                        {stop.label}
                      </span>
                    </div>

                    <div className="w-full md:w-32 h-36 md:h-24 rounded-2xl overflow-hidden bg-zinc-800 flex-shrink-0">
                      <img
                        src={
                          pl.image_url ||
                          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80"
                        }
                        alt={displayName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-base font-black text-white truncate">
                          {displayName}
                        </h3>
                        {pl.is_verified && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
                            <ShieldCheck size={11} /> SmartPlace
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-black text-amber-400">
                          <Star size={12} fill="currentColor" />
                          {Number(pl.rating || 5).toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 flex items-center gap-1.5 mb-1">
                        <MapPin size={12} className="text-[#03C75A] flex-shrink-0" />
                        {pl.address}
                      </p>
                      <p className="text-[11px] text-emerald-400/90 font-medium">
                        {stop.reason}
                      </p>
                    </div>

                    <div className="flex sm:flex-row md:flex-col gap-2 flex-shrink-0">
                      <Link
                        href={`/places/${pl.id}`}
                        className="flex items-center justify-center gap-1.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-4 py-2.5 rounded-xl transition"
                      >
                        {t.concierge.viewBtn} <ArrowUpRight size={13} />
                      </Link>
                      <Link
                        href={`/places/${pl.id}/menu`}
                        className="flex items-center justify-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs px-4 py-2.5 rounded-xl border border-zinc-700 transition"
                      >
                        <Utensils size={12} /> {t.concierge.qrMenuBtn}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
