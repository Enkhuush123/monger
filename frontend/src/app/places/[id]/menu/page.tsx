"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import QrStandModal from "@/components/QrStandModal";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { DEFAULT_PLACES, PlaceMenuItemData } from "@/lib/fallbackData";
import {
  ChevronLeft,
  QrCode,
  Plus,
  Flame,
  Utensils,
  CheckCircle,
  ShieldCheck,
  MapPin,
  Sparkles,
} from "lucide-react";

type Lang = "mn" | "ko" | "en" | "ja";

const LANGUAGES: { code: Lang; name: string; flag: string }[] = [
  { code: "mn", name: "Монгол", flag: "🇲🇳" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
];

const UI_TEXT: Record<Lang, any> = {
  mn: {
    back: "Газрын хуудас руу буцах",
    title: "Дижитал Цэс & Үнийн Хүснэгт",
    popular: "Эрэлттэй",
    all: "Бүгд",
    addOwner: "+ Цэсэнд нэмэх (Эзэмшигч)",
    qrBtn: "Ширээний QR Хэвлэх",
    empty: "Одоогоор цэс бүртгэгдээгүй байна.",
    approx: "Ойролцоо үнэ",
  },
  ko: {
    back: "매장 상세로 돌아가기",
    title: "4개 국어 디지털 메뉴 & 가격표",
    popular: "인기 추천",
    all: "전체",
    addOwner: "+ 메뉴 추가 (사장님용)",
    qrBtn: "테이블 QR 출력",
    empty: "등록된 메뉴가 없습니다.",
    approx: "예상 원화 환산",
  },
  en: {
    back: "Back to Venue",
    title: "4-Language Digital Menu & Price List",
    popular: "Popular",
    all: "All",
    addOwner: "+ Add Menu Item (Owner)",
    qrBtn: "Print Table QR",
    empty: "No menu items yet.",
    approx: "Approx USD",
  },
  ja: {
    back: "店舗ページへ戻る",
    title: "多言語デジタルメニュー・料金表",
    popular: "人気",
    all: "すべて",
    addOwner: "+ メニュー追加 (オーナー用)",
    qrBtn: "卓上QRを印刷",
    empty: "メニューがまだ登録されていません。",
    approx: "日本円目安",
  },
};

function formatCurrencyHint(priceMnt: number, lang: Lang): string | null {
  if (lang === "ko") {
    const krw = Math.round(priceMnt * 0.41);
    return `≈ ₩${krw.toLocaleString()}`;
  }
  if (lang === "en") {
    const usd = (priceMnt / 3400).toFixed(1);
    return `≈ $${usd}`;
  }
  if (lang === "ja") {
    const jpy = Math.round(priceMnt * 0.044);
    return `≈ ¥${jpy.toLocaleString()}`;
  }
  return null;
}

export default function PlaceMenuPage() {
  const params = useParams();
  const placeId = params?.id ? Number(params.id) : 1;
  const fallbackPlace = DEFAULT_PLACES.find((p) => p.id === placeId) || DEFAULT_PLACES[0];

  const [place, setPlace] = useState<any>(fallbackPlace);
  const [menuItems, setMenuItems] = useState<PlaceMenuItemData[]>(fallbackPlace.menu_items || []);
  const { lang, setLang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isQrOpen, setIsQrOpen] = useState(false);

  // Owner quick-add state
  const [showAddForm, setShowAddForm] = useState(false);
  const [catInput, setCatInput] = useState("Үндсэн");
  const [nameMn, setNameMn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameKo, setNameKo] = useState("");
  const [nameJa, setNameJa] = useState("");
  const [descMn, setDescMn] = useState("");
  const [priceMnt, setPriceMnt] = useState("15000");
  const [isPopular, setIsPopular] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [addedMsg, setAddedMsg] = useState("");

  useEffect(() => {
    fetch(getApiUrl(`/api/v1/places/${placeId}`))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.name) setPlace(data);
      })
      .catch(() => {});

    fetch(getApiUrl(`/api/v1/places/${placeId}/menu`))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setMenuItems(data);
        }
      })
      .catch(() => {});
  }, [placeId]);

  const t = UI_TEXT[lang];
  const categories = ["all", ...Array.from(new Set(menuItems.map((m) => m.category)))];
  const filteredItems =
    selectedCategory === "all"
      ? menuItems
      : menuItems.filter((m) => m.category === selectedCategory);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameMn.trim() || !priceMnt) return;
    setSubmitting(true);

    const payload = {
      category: catInput || "Үндсэн",
      name_mn: nameMn.trim(),
      name_en: nameEn.trim() || nameMn.trim(),
      name_ko: nameKo.trim() || nameEn.trim() || nameMn.trim(),
      name_ja: nameJa.trim() || nameEn.trim() || nameMn.trim(),
      description_mn: descMn.trim() || null,
      price_mnt: Number(priceMnt) || 0,
      is_popular: isPopular,
      is_available: true,
    };

    try {
      const res = await fetch(getApiUrl(`/api/v1/places/${placeId}/menu`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        setMenuItems((prev) => [created, ...prev]);
      } else {
        throw new Error("Fallback insert");
      }
    } catch {
      setMenuItems((prev) => [
        {
          id: Date.now(),
          place_id: placeId,
          ...payload,
          description_mn: payload.description_mn || undefined,
        },
        ...prev,
      ]);
    } finally {
      setNameMn("");
      setNameEn("");
      setNameKo("");
      setNameJa("");
      setDescMn("");
      setAddedMsg("Шинэ цэсний бүтээгдэхүүн нэмэгдлээ!");
      setSubmitting(false);
      setShowAddForm(false);
      setTimeout(() => setAddedMsg(""), 3500);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-4xl mx-auto pt-28 pb-24 px-4 sm:px-6">
        {/* Top Navigation + QR Modal Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href={`/places/${placeId}`}
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-[#03C75A] transition bg-zinc-900/70 px-4 py-2 rounded-full border border-zinc-800"
          >
            <ChevronLeft size={15} />
            {t.back}
          </Link>

          <button
            onClick={() => setIsQrOpen(true)}
            className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-4 py-2 rounded-full transition shadow-lg shadow-[#03C75A]/20"
          >
            <QrCode size={15} />
            {t.qrBtn}
          </button>
        </div>

        {/* Venue Menu Hero Card */}
        <div className="bg-zinc-900/75 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 sm:p-8 mb-6 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#03C75A]/15 blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-[#03C75A]/15 text-[#03C75A] border border-[#03C75A]/30 px-2.5 py-0.5 rounded-full">
                  <Sparkles size={11} /> {t.title}
                </span>
                {place.is_verified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-full">
                    <ShieldCheck size={11} /> SmartPlace
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {lang !== "mn" && place.name_en ? place.name_en : place.name}
              </h1>
              <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-1">
                <MapPin size={12} className="text-[#03C75A]" />
                {place.address}
              </p>
            </div>

            {/* Sticky 4-Language Switcher Pills */}
            <div className="flex items-center gap-1.5 bg-zinc-950/80 p-1.5 rounded-2xl border border-zinc-800 self-start">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    lang === l.code
                      ? "bg-[#03C75A] text-black shadow-md shadow-[#03C75A]/20"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <span>{l.flag}</span>
                  <span className="hidden sm:inline">{l.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter & Owner Add Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? "bg-[#03C75A] text-black shadow-md shadow-[#03C75A]/20"
                    : "bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700"
                }`}
              >
                {cat === "all" ? t.all : cat}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#03C75A] bg-[#03C75A]/10 hover:bg-[#03C75A]/20 border border-[#03C75A]/25 px-4 py-2 rounded-full transition"
          >
            <Plus size={14} />
            {t.addOwner}
          </button>
        </div>

        {addedMsg && (
          <div className="mb-5 p-3.5 bg-[#03C75A]/10 border border-[#03C75A]/30 text-[#03C75A] text-xs font-bold rounded-2xl flex items-center gap-2">
            <CheckCircle size={15} />
            {addedMsg}
          </div>
        )}

        {/* Collapsible Owner Add Item Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddItem}
            className="bg-zinc-900/90 border border-zinc-700/80 rounded-3xl p-6 mb-8 space-y-4 shadow-xl"
          >
            <h3 className="text-sm font-black text-white">Шинэ бүтээгдэхүүн / үйлчилгээ нэмэх</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={nameMn}
                onChange={(e) => setNameMn(e.target.value)}
                placeholder="Монгол нэр *"
                className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
              />
              <input
                type="text"
                value={catInput}
                onChange={(e) => setCatInput(e.target.value)}
                placeholder="Ангилал (ж.нь: Кофе, Хоол)"
                className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
              />
              <input
                type="number"
                required
                value={priceMnt}
                onChange={(e) => setPriceMnt(e.target.value)}
                placeholder="Үнэ (₮) *"
                className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={nameKo}
                onChange={(e) => setNameKo(e.target.value)}
                placeholder="🇰🇷 한국어 нэр"
                className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
              />
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="🇬🇧 English name"
                className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
              />
              <input
                type="text"
                value={nameJa}
                onChange={(e) => setNameJa(e.target.value)}
                placeholder="🇯🇵 日本語名"
                className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <input
                type="text"
                value={descMn}
                onChange={(e) => setDescMn(e.target.value)}
                placeholder="Орц, тайлбар..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
              />
              <label className="flex items-center gap-2 text-xs text-zinc-300 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                  className="accent-[#03C75A]"
                />
                Эрэлттэй гэж онцлох
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-xl transition"
              >
                {submitting ? "Хадгалж байна..." : "Хадгалах"}
              </button>
            </div>
          </form>
        )}

        {/* Menu Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-500 text-sm">
            <Utensils size={36} className="mx-auto mb-3 text-zinc-600" />
            {t.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const title =
                lang === "ko"
                  ? item.name_ko || item.name_en || item.name_mn
                  : lang === "en"
                  ? item.name_en || item.name_mn
                  : lang === "ja"
                  ? item.name_ja || item.name_en || item.name_mn
                  : item.name_mn;

              const desc =
                lang === "ko"
                  ? item.description_ko || item.description_en || item.description_mn
                  : lang === "en"
                  ? item.description_en || item.description_mn
                  : lang === "ja"
                  ? item.description_ja || item.description_en || item.description_mn
                  : item.description_mn;

              const hint = formatCurrencyHint(item.price_mnt, lang);

              return (
                <div
                  key={item.id}
                  className="bg-zinc-900/70 backdrop-blur-xl border border-zinc-800/80 hover:border-[#03C75A]/40 rounded-2xl p-5 flex flex-col justify-between transition shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 bg-zinc-800 px-2.5 py-0.5 rounded-md">
                        {item.category}
                      </span>
                      {item.is_popular && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                          <Flame size={10} /> {t.popular}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-black text-white mb-1.5">{title}</h3>
                    {desc && (
                      <p className="text-xs text-zinc-400 leading-relaxed mb-4">{desc}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800/70">
                    <span className="text-lg font-black text-[#03C75A]">
                      {item.price_mnt.toLocaleString()} ₮
                    </span>
                    {hint && (
                      <span className="text-[11px] font-mono font-bold text-zinc-300 bg-zinc-800/90 px-2.5 py-1 rounded-lg border border-zinc-700/60">
                        {hint}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <QrStandModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        place={place}
      />
    </div>
  );
}
