"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import AdSlotCard from "@/components/AdSlotCard";
import WeatherWidget from "@/components/WeatherWidget";
import { getApiUrl } from "@/lib/api";
import { DEFAULT_ARTICLES, DEFAULT_PRIMARY_AD } from "@/lib/fallbackData";
import {
  Newspaper,
  Search,
  Eye,
  Clock,
  ArrowUpRight,
  Edit3,
  Megaphone,
  Sparkles,
  User,
} from "lucide-react";

const NEWS_CATEGORIES = ["Бүгд", "Технологи", "Эдийн засаг", "Нийгэм", "Аялал & Соёл", "Дэлхий"];

export default function NewsPage() {
  const [articles, setArticles] = useState<any[]>(DEFAULT_ARTICLES);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Бүгд");
  const [searchAd, setSearchAd] = useState<any>(null);
  const [sidebarAd, setSidebarAd] = useState<any>(null);

  const loadArticles = (query: string) => {
    setLoading(true);
    const path = query.trim()
      ? `/api/v1/articles/search?q=${encodeURIComponent(query.trim())}`
      : `/api/v1/articles/`;

    fetch(getApiUrl(path))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setArticles(data);
        } else {
          setArticles(
            query.trim()
              ? DEFAULT_ARTICLES.filter(
                  (a) =>
                    a.title.toLowerCase().includes(query.toLowerCase()) ||
                    a.content.toLowerCase().includes(query.toLowerCase())
                )
              : DEFAULT_ARTICLES
          );
        }
        setLoading(false);
      })
      .catch(() => {
        setArticles(DEFAULT_ARTICLES);
        setLoading(false);
      });

    if (query.trim()) {
      fetch(getApiUrl(`/api/v1/ads/active?ad_type=search_top&keyword=${encodeURIComponent(query.trim())}`))
        .then((res) => (res.ok ? res.json() : null))
        .then((ads) => {
          setSearchAd(Array.isArray(ads) && ads.length > 0 ? ads[0] : null);
        })
        .catch(() => setSearchAd(null));
    } else {
      setSearchAd(null);
    }
  };

  useEffect(() => {
    loadArticles("");
    fetch(getApiUrl("/api/v1/ads/active?ad_type=sidebar"))
      .then((res) => (res.ok ? res.json() : null))
      .then((ads) => {
        if (Array.isArray(ads) && ads.length > 0) {
          setSidebarAd(ads[0]);
        } else {
          setSidebarAd(DEFAULT_PRIMARY_AD);
        }
      })
      .catch(() => setSidebarAd(DEFAULT_PRIMARY_AD));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadArticles(searchQuery);
  };

  const filtered =
    selectedCategory === "Бүгд"
      ? articles
      : articles.filter((a) => (a.category?.name || "Мэдээ") === selectedCategory);

  const leadArticle = filtered.length > 0 ? filtered[0] : null;
  const gridArticles = filtered.length > 1 ? filtered.slice(1) : [];

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header q={searchQuery} />

      <main className="max-w-7xl mx-auto pt-28 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Magazine Hero Header */}
        <div className="relative bg-zinc-900/75 backdrop-blur-2xl border border-zinc-800 rounded-3xl p-6 sm:p-10 mb-8 shadow-2xl overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#03C75A]/15 blur-3xl rounded-full pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/25 px-3.5 py-1.5 rounded-full">
                  <Newspaper size={13} /> Monger Мэдээ • Редакц & AI
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 bg-zinc-950/90 border border-zinc-800 px-3 py-1.5 rounded-full">
                  🤖 AI Автомат • 3 хоног тутам зурагтай шинэчлэгдэнэ
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Технологи, Эдийн Засаг & Дэлхийн Мэдээ
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                Өдөр тутмын хамгийн шуурхай мэдээллийг нэг дор, зурагтай, цэгцтэй унш.
              </p>
            </div>

            <Link
              href="/write"
              className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-5 py-3 rounded-full transition shadow-lg shadow-[#03C75A]/25 self-start"
            >
              <Edit3 size={14} /> Мэдээ оруулах
            </Link>
          </div>

          <form onSubmit={handleSearch} className="relative max-w-xl z-10">
            <div className="flex items-center bg-zinc-950/90 border border-zinc-800 rounded-2xl p-1.5">
              <Search size={17} className="text-zinc-400 mx-3 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Мэдээ, сэдэв, түлхүүр үгээр хайх..."
                className="w-full bg-transparent text-white text-xs sm:text-sm focus:outline-none py-2"
              />
              <button
                type="submit"
                className="bg-[#03C75A] hover:bg-[#02b350] text-black font-black px-5 py-2 rounded-xl text-xs transition"
              >
                Хайх
              </button>
            </div>
          </form>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? "bg-[#03C75A] text-black shadow-md shadow-[#03C75A]/20"
                  : "bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-8">
            {searchAd && <AdSlotCard ad={searchAd} variant="search_top" />}

            {loading ? (
              <div className="text-center py-16 text-zinc-500 text-sm animate-pulse">
                Мэдээ татаж байна...
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-500 text-sm">
                Энэ ангилалд мэдээ олдсонгүй.
              </div>
            ) : (
              <>
                {/* Cinematic Lead Hero Story */}
                {leadArticle && (
                  <Link href={`/article/${leadArticle.id}`} className="group block">
                    <article className="relative rounded-3xl overflow-hidden border border-zinc-800 hover:border-[#03C75A]/60 transition-all duration-300 shadow-2xl bg-zinc-900">
                      <div className="relative h-72 sm:h-96 w-full overflow-hidden">
                        <img
                          src={leadArticle.image_url || "/places/blue-sky.jpg"}
                          alt={leadArticle.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/65 to-transparent" />

                        <div className="absolute top-4 left-4 flex items-center gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider bg-[#03C75A] text-black px-3 py-1 rounded-full shadow-lg">
                            Онцлох • {leadArticle.category?.name || "Мэдээ"}
                          </span>
                          <span className="text-[11px] font-bold bg-black/70 backdrop-blur-md text-zinc-200 px-3 py-1 rounded-full border border-white/10">
                            ~{leadArticle.read_minutes || 3} мин уншина
                          </span>
                        </div>

                        <div className="absolute bottom-6 left-6 right-6">
                          <h2 className="text-2xl sm:text-3xl font-black text-white group-hover:text-[#03C75A] transition leading-snug mb-2.5">
                            {leadArticle.title}
                          </h2>
                          <p className="text-zinc-300 text-xs sm:text-sm line-clamp-2 mb-4 max-w-3xl">
                            {leadArticle.content}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                            <span className="flex items-center gap-1.5 text-zinc-200 font-bold">
                              <User size={13} className="text-[#03C75A]" />
                              @{leadArticle.author?.username || "monger_reporter"}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Eye size={13} /> {leadArticle.views || 0}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock size={13} /> {new Date(leadArticle.created_at || Date.now()).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  </Link>
                )}

                {/* Magazine Photo Grid */}
                {gridArticles.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {gridArticles.map((article: any) => (
                      <Link key={article.id} href={`/article/${article.id}`} className="group block h-full">
                        <article className="bg-zinc-900/70 backdrop-blur-xl h-full rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 shadow-xl overflow-hidden">
                          <div>
                            <div className="relative h-44 w-full bg-zinc-800 overflow-hidden">
                              <img
                                src={article.image_url || "/places/chinggis-museum.jpg"}
                                alt={article.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
                              <span className="absolute top-3 left-3 text-[10px] font-black text-[#03C75A] uppercase tracking-wider bg-zinc-950/85 backdrop-blur-md border border-[#03C75A]/30 px-2.5 py-1 rounded-full">
                                {article.category?.name || "Мэдээ"}
                              </span>
                              <span className="absolute bottom-2.5 right-3 text-[10px] font-bold text-zinc-200 bg-black/70 px-2 py-0.5 rounded-full">
                                ~{article.read_minutes || 3} мин
                              </span>
                            </div>

                            <div className="p-5">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[11px] font-bold text-zinc-400">
                                  @{article.author?.username || "monger_reporter"}
                                </span>
                                <ArrowUpRight size={15} className="text-zinc-500 group-hover:text-[#03C75A] transition" />
                              </div>
                              <h3 className="text-base sm:text-lg font-black text-white mb-2 group-hover:text-[#03C75A] transition line-clamp-2 leading-snug">
                                {article.title}
                              </h3>
                              <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed">
                                {article.content}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs text-zinc-500 px-5 py-3.5 border-t border-zinc-800/60">
                            <span className="flex items-center gap-1.5">
                              <Eye size={13} /> {article.views || 0}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock size={13} /> {new Date(article.created_at || Date.now()).toLocaleDateString()}
                            </span>
                          </div>
                        </article>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Sidebar: Live Weather + Sidebar Ad + Promo */}
          <div className="lg:col-span-1 space-y-6">
            <WeatherWidget />

            {sidebarAd && <AdSlotCard ad={sidebarAd} variant="sidebar" />}

            <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-5">
              <div className="flex items-center gap-2 text-xs font-black text-[#03C75A] mb-2">
                <Sparkles size={14} /> Бизнес сурталчилгаа
              </div>
              <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
                Энэ баруун буланд та өдрийн ердөө 7,000₮-өөр сурталчилгаа байршуулах боломжтой.
              </p>
              <Link
                href="/ads/create"
                className="w-full inline-flex items-center justify-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs py-2.5 rounded-xl border border-zinc-700 transition"
              >
                <Megaphone size={13} /> Зар байршуулах
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
