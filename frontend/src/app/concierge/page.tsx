"use client";

import { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import { matchesMnQuery } from "@/lib/mnSearch";
import { useLanguage } from "@/context/LanguageContext";
import { Lang } from "@/lib/i18n";
import { DEFAULT_PLACES } from "@/lib/fallbackData";
import {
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
  Coffee,
  Landmark,
  GlassWater,
  Map as MapIcon,
  List as ListIcon,
  Copy,
  Check,
  X,
} from "lucide-react";

const PlacesMap = dynamic(() => import("@/components/PlacesMap"), { ssr: false });

const STYLES = [
  {
    id: "all",
    icon: Compass,
    label: { mn: "Бүх шилдэг", ko: "종합 추천", en: "All Highlights", ja: "王道コース" },
  },
  {
    id: "coffee",
    icon: Coffee,
    label: { mn: "Кофе & Ажил", ko: "카페 & 노마드", en: "Coffee & Work", ja: "カフェ巡り" },
  },
  {
    id: "food",
    icon: Utensils,
    label: { mn: "Хоол & Ресторан", ko: "맛집 탐방", en: "Food & Dining", ja: "グルメ" },
  },
  {
    id: "culture",
    icon: Landmark,
    label: { mn: "Соёл & Музей", ko: "역사 & 문화", en: "Culture & History", ja: "歴史・文化" },
  },
  {
    id: "nightlife",
    icon: GlassWater,
    label: { mn: "Шөнийн амьдрал", ko: "야경 & 라운지", en: "Nightlife", ja: "ナイトライフ" },
  },
];

const QUICK_PROMPTS: Record<Lang, string[]> = {
  mn: [
    "Чимээгүй кофе шоп ба оройн ресторан",
    "Түүхийн музей ба үндэсний хоол",
    "Үзэмжтэй лоунж ба жазз хөгжим",
  ],
  ko: [
    "조용한 스페셜티 카페와 전통 맛집",
    "몽골 역사 박물관 & 시내 명소",
    "야경 좋은 라운지와 재즈바",
  ],
  en: [
    "Quiet specialty coffee & dinner spot",
    "National museum & Mongolian cuisine",
    "Skyline lounge & live jazz evening",
  ],
  ja: [
    "落ち着いたカフェとモンゴル料理",
    "国立博物館と歴史スポット巡り",
    "夜景ラウンジ＆ライブジャズ",
  ],
};

const GUIDE_UI: Record<Lang, {
  stepDuration: string;
  stepStyle: string;
  stepQuery: string;
  routeTab: string;
  mapTab: string;
  allDays: string;
  copyBtn: string;
  copiedBtn: string;
  stopsCount: string;
}> = {
  mn: {
    stepDuration: "1. Аяллын хугацаа",
    stepStyle: "2. Хүссэн төрөл",
    stepQuery: "3. Юу сонирхож байгаагаа бичих (Кирилл эсвэл Латин)",
    routeTab: "Маршрут",
    mapTab: "Газрын зураг",
    allDays: "Бүх өдөр",
    copyBtn: "Маршрут хуулах",
    copiedBtn: "Хууллаа ✓",
    stopsCount: "зогсоол",
  },
  ko: {
    stepDuration: "1. 여행 일수",
    stepStyle: "2. 여행 스타일",
    stepQuery: "3. 원하는 분위기·장소 입력",
    routeTab: "일정 목록",
    mapTab: "지도 보기",
    allDays: "전체 일정",
    copyBtn: "일정 복사",
    copiedBtn: "복사됨 ✓",
    stopsCount: "곳",
  },
  en: {
    stepDuration: "1. Trip Length",
    stepStyle: "2. Vibe & Focus",
    stepQuery: "3. What are you in the mood for?",
    routeTab: "Itinerary",
    mapTab: "Route Map",
    allDays: "All Days",
    copyBtn: "Copy Route",
    copiedBtn: "Copied ✓",
    stopsCount: "stops",
  },
  ja: {
    stepDuration: "1. 日数を選択",
    stepStyle: "2. スタイル",
    stepQuery: "3. 行きたい場所や気分を入力",
    routeTab: "ルート一覧",
    mapTab: "マップ表示",
    allDays: "全日程",
    copyBtn: "プランをコピー",
    copiedBtn: "コピー済み ✓",
    stopsCount: "件",
  },
};

const CATEGORY_ALIASES: Record<string, string[]> = {
  cafe: ["кофе", "кафе", "kofe", "kafe", "coffee", "cafe", "латте", "ажлын", "чимээгүй", "카페", "커피", "カフェ"],
  restaurant: ["хоол", "ресторан", "hool", "kool", "xool", "restoran", "food", "dinner", "restaurant", "맛집", "식당", "レストラン", "グルメ"],
  attraction: ["музей", "үзвэр", "соёл", "сүм", "muzei", "museum", "culture", "temple", "박물관", "명소", "博物館"],
  nightlife: ["жазз", "клуб", "лоунж", "шөнийн", "jazz", "club", "lounge", "nightlife", "재즈", "야경", "ジャズ"],
  hotel: ["буудал", "зочид", "hotel", "stay", "호텔", "ホテル"],
};

const PRICE_MAP: Record<string, number> = {
  "₮": 25000,
  "₮₮": 45000,
  "₮₮₮": 95000,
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
    const tokens = query
      .replace(/,/g, " ")
      .split(/\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);

    const catHits = new Set<string>();
    for (const [cat, kws] of Object.entries(CATEGORY_ALIASES)) {
      if (kws.some((kw) => tokens.some((tok) => kw.includes(tok.toLowerCase()) || tok.toLowerCase().includes(kw)))) {
        catHits.add(cat);
      }
    }

    pool = pool
      .map((p, idx) => {
        let score = 0;
        if (catHits.has(p.category)) score += 6;
        if (cats.includes(p.category) && style !== "all") score += 2;
        for (const tok of tokens) {
          if (matchesMnQuery([p.name, p.name_en, p.description, p.description_en, p.category, p.address], tok)) {
            score += 5;
          }
        }
        return { p, score, idx };
      })
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .map((x) => x.p);
  }

  const slotDefs: { time: string; labels: Record<Lang, string> }[] = [
    { time: "10:00", labels: { mn: "Өглөө", ko: "오전 코스", en: "Morning", ja: "午前" } },
    { time: "13:30", labels: { mn: "Өдөр", ko: "오후 코스", en: "Afternoon", ja: "午後" } },
    { time: "18:30", labels: { mn: "Орой", ko: "저녁 코스", en: "Evening", ja: "夜" } },
  ];
  const selected = pool.slice(0, Math.min(pool.length, Math.max(3, days * 3)));
  const estimatedBudget = selected.reduce(
    (sum, p) => sum + (PRICE_MAP[p.price_level || "₮₮"] || 45000),
    0
  );

  return {
    title:
      lang === "ko"
        ? "울란바토르 맞춤 여행 코스"
        : lang === "en"
        ? "Ulaanbaatar City Itinerary"
        : lang === "ja"
        ? "ウランバートル観光プラン"
        : "Улаанбаатараар аялах маршрут",
    summary:
      lang === "ko"
        ? `${days}일 동안 엄선된 명소·카페·맛집 ${selected.length}곳을 연결했습니다.`
        : lang === "en"
        ? `${days}-day route connecting ${selected.length} top-rated venues across the city.`
        : lang === "ja"
        ? `${days}日間で厳選${selected.length}スポットを効率よく巡るコースです。`
        : `${days} өдрийн хугацаанд хамгийн өндөр үнэлгээтэй ${selected.length} газрыг холбосон маршрут.`,
    days,
    estimated_budget_mnt: estimatedBudget,
    tips: [
      lang === "ko"
        ? "각 매장의 4개 국어 QR 메뉴 버튼으로 가격을 미리 확인하세요."
        : lang === "en"
        ? "Check each venue's 4-language QR menu beforehand to preview dishes and prices."
        : lang === "ja"
        ? "各店舗の多言語QRメニューから事前に料金とメニューを確認できます。"
        : "Газруудын цахим цэс рүү орж үнэ болон онцлох хоолыг урьдчилан хараарай.",
    ],
    stops: selected.map((place, idx) => ({
      day: Math.floor(idx / 3) + 1,
      time_slot: slotDefs[idx % 3].time,
      label: slotDefs[idx % 3].labels[lang],
      reason: place.is_verified
        ? `SmartPlace Баталгаажсан • ★ ${place.rating.toFixed(1)}`
        : `★ ${place.rating.toFixed(1)}`,
      place,
    })),
  };
}

export default function ConciergePage() {
  const { lang, t } = useLanguage();
  const ui = GUIDE_UI[lang];

  const [days, setDays] = useState<number>(1);
  const [style, setStyle] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"timeline" | "map">("timeline");
  const [activeDay, setActiveDay] = useState<number>(0);
  const [copiedPlan, setCopiedPlan] = useState<boolean>(false);

  const generatePlan = async (customQuery?: string, customLang?: Lang, customDays?: number, customStyle?: string) => {
    const activeQuery = customQuery !== undefined ? customQuery : query;
    const activeLang = customLang || lang;
    const activeDays = customDays || days;
    const activeStyle = customStyle || style;

    setLoading(true);
    setActiveDay(0);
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

  const filteredStops = useMemo(() => {
    const all = plan?.stops || [];
    if (activeDay === 0) return all;
    return all.filter((s: any) => s.day === activeDay);
  }, [plan, activeDay]);

  const mapPlaces = useMemo(
    () => filteredStops.map((s: any) => s.place).filter(Boolean),
    [filteredStops]
  );

  const handleCopyItinerary = () => {
    if (!plan?.stops) return;
    const lines = [
      plan.title,
      plan.summary,
      `${t.concierge.budgetLabel}: ~${Number(plan.estimated_budget_mnt || 0).toLocaleString()} ₮`,
      "",
      ...filteredStops.map((stop: any, idx: number) => {
        const pl = stop.place;
        const name = lang !== "mn" && pl.name_en ? pl.name_en : pl.name;
        return `${idx + 1}. [${t.concierge.dayLabel} ${stop.day} • ${stop.time_slot}] ${name} — ${pl.address}`;
      }),
    ];
    navigator.clipboard.writeText(lines.join("\n"));
    setCopiedPlan(true);
    setTimeout(() => setCopiedPlan(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-5xl mx-auto pt-28 pb-24 px-4 sm:px-6">
        {/* Step-by-Step Planner Hero */}
        <div className="relative bg-zinc-900/75 backdrop-blur-2xl border border-zinc-800 rounded-3xl p-6 sm:p-10 mb-8 shadow-2xl overflow-hidden">
          <div className="absolute -top-16 -right-16 w-72 h-72 bg-[#03C75A]/15 blur-3xl rounded-full pointer-events-none" />

          <div className="relative z-10 mb-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/25 px-3.5 py-1.5 rounded-full mb-3">
              <Compass size={13} /> {t.concierge.badge}
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
              {t.concierge.title}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              {t.concierge.sub}
            </p>
          </div>

          {/* Step Controls */}
          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            {/* Step 1: Days */}
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                {ui.stepDuration}
              </span>
              <div className="flex flex-wrap gap-2">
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
                        ? "bg-[#03C75A] text-black border-[#03C75A] shadow-md shadow-[#03C75A]/20"
                        : "bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    {d} {t.concierge.dayLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Style Cards */}
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                {ui.stepStyle}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {STYLES.map((s) => {
                  const Icon = s.icon;
                  const active = style === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setStyle(s.id);
                        generatePlan(query, lang, days, s.id);
                      }}
                      className={`flex items-center justify-center sm:justify-start gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold border transition ${
                        active
                          ? "bg-[#03C75A]/15 text-[#03C75A] border-[#03C75A]/50 shadow-sm"
                          : "bg-zinc-950/80 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700"
                      }`}
                    >
                      <Icon size={14} className={active ? "text-[#03C75A]" : "text-zinc-500"} />
                      <span className="truncate">{s.label[lang]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Search / Interests */}
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                {ui.stepQuery}
              </span>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.concierge.inputPlaceholder}
                    className="w-full pl-4 pr-10 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#03C75A]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        generatePlan("", lang, days, style);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                      aria-label="Clear"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-2xl transition shadow-lg shadow-[#03C75A]/20 disabled:opacity-60"
                >
                  <Send size={14} />
                  {loading ? t.concierge.generating : t.concierge.generateBtn}
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2.5">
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
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>

        {/* Itinerary Output */}
        {plan && (
          <div className="space-y-6">
            {/* Summary Bar */}
            <div className="bg-zinc-900/75 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white mb-1 flex items-center gap-2">
                  <Compass size={20} className="text-[#03C75A]" />
                  {plan.title}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400">
                  {plan.summary} ({filteredStops.length} {ui.stopsCount})
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-zinc-950 border border-zinc-800 px-4 py-2.5 rounded-2xl flex items-center gap-3">
                  <Wallet size={17} className="text-[#03C75A]" />
                  <div>
                    <span className="text-[10px] font-bold uppercase text-zinc-500 block">
                      {t.concierge.budgetLabel}
                    </span>
                    <span className="text-sm font-black text-white">
                      ~{Number(plan.estimated_budget_mnt || 0).toLocaleString()} ₮
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyItinerary}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold text-zinc-100 transition"
                >
                  {copiedPlan ? <Check size={14} className="text-[#03C75A]" /> : <Copy size={14} />}
                  {copiedPlan ? ui.copiedBtn : ui.copyBtn}
                </button>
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

            {/* Day Filter Tabs + Route/Map View Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {days > 1 ? (
                <div className="flex flex-wrap items-center gap-1.5 bg-zinc-900/90 border border-zinc-800 p-1 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setActiveDay(0)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                      activeDay === 0 ? "bg-[#03C75A] text-black" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {ui.allDays}
                  </button>
                  {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setActiveDay(d)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                        activeDay === d ? "bg-[#03C75A] text-black" : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {d} {t.concierge.dayLabel}
                    </button>
                  ))}
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-1 bg-zinc-900/90 border border-zinc-800 p-1 rounded-full">
                <button
                  type="button"
                  onClick={() => setViewMode("timeline")}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition ${
                    viewMode === "timeline"
                      ? "bg-[#03C75A] text-black shadow-md shadow-[#03C75A]/20"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <ListIcon size={14} /> {ui.routeTab}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("map")}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition ${
                    viewMode === "map"
                      ? "bg-[#03C75A] text-black shadow-md shadow-[#03C75A]/20"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <MapIcon size={14} /> {ui.mapTab}
                </button>
              </div>
            </div>

            {viewMode === "map" ? (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-2 shadow-2xl">
                <PlacesMap places={mapPlaces} lang={lang} compact={true} />
              </div>
            ) : (
              /* Vertical Numbered Emerald Timeline */
              <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-[#03C75A] before:via-[#03C75A]/40 before:to-zinc-800">
                {filteredStops.map((stop: any, index: number) => {
                  const pl = stop.place;
                  const displayName = lang !== "mn" && pl.name_en ? pl.name_en : pl.name;
                  return (
                    <div key={`${pl.id}-${index}`} className="relative">
                      <span className="absolute -left-6 sm:-left-8 top-6 w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-[#03C75A] text-black font-black text-[11px] sm:text-xs flex items-center justify-center shadow-lg shadow-[#03C75A]/30 ring-4 ring-[#070b09]">
                        {index + 1}
                      </span>

                      <div className="bg-zinc-900/75 backdrop-blur-xl border border-zinc-800/80 hover:border-[#03C75A]/45 rounded-3xl p-5 flex flex-col md:flex-row items-stretch md:items-center gap-5 transition shadow-xl">
                        <div className="flex md:flex-col items-center md:items-start gap-2 md:w-28 flex-shrink-0">
                          <span className="text-[10px] font-black uppercase bg-[#03C75A]/15 text-[#03C75A] border border-[#03C75A]/30 px-2.5 py-0.5 rounded-full">
                            {t.concierge.dayLabel} {stop.day}
                          </span>
                          <span className="flex items-center gap-1 text-sm font-black text-white font-mono">
                            <Clock size={14} className="text-[#03C75A]" />
                            {stop.time_slot}
                          </span>
                          <span className="text-[10px] font-bold text-zinc-400">
                            {stop.label}
                          </span>
                        </div>

                        <div className="w-full md:w-36 h-36 md:h-24 rounded-2xl overflow-hidden bg-zinc-800 flex-shrink-0">
                          <img
                            src={pl.image_url || "/places/chinggis-museum.jpg"}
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
                            {pl.price_level && (
                              <span className="text-[11px] font-mono text-zinc-400">
                                {pl.price_level}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-400 flex items-center gap-1.5 mb-1">
                            <MapPin size={12} className="text-[#03C75A] flex-shrink-0" />
                            <span className="truncate">{pl.address}</span>
                          </p>
                          {pl.working_hours && (
                            <p className="text-[11px] text-zinc-500 font-mono mb-1">
                              {pl.working_hours}
                            </p>
                          )}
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
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
