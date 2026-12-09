"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import AdSlotCard from "@/components/AdSlotCard";
import WeatherWidget from "@/components/WeatherWidget";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/lib/i18n";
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
  RefreshCw,
} from "lucide-react";

const NEWS_CATEGORIES = [
  "Бүгд",
  "Монгол",
  "Технологи",
  "Эдийн засаг",
  "Дэлхий",
  "Нийгэм",
  "Аялал & Соёл",
];

interface NewsCatalogClientProps {
  initialArticles: any[];
  initialSidebarAd: any | null;
  initialQuery?: string;
  isFallback?: boolean;
}

export default function NewsCatalogClient({
  initialArticles,
  initialSidebarAd,
  initialQuery = "",
  isFallback = false,
}: NewsCatalogClientProps) {
  const { lang, t } = useLanguage();
  const nT = t.news;

  const [articles, setArticles] = useState<any[]>(initialArticles);
  const [loading, setLoading] = useState(false);
  const [refreshingAi, setRefreshingAi] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState("Бүгд");
  const [searchAd, setSearchAd] = useState<any>(null);
  const [translatedTitles, setTranslatedTitles] = useState<Record<number, string>>({});
  const [translatedExcerpts, setTranslatedExcerpts] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!isFallback) return;
    let cancelled = false;
    fetch(getApiUrl("/api/v1/articles?limit=30"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setArticles(data);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isFallback]);

  const handleRefreshAiNews = async () => {
    if (refreshingAi) return;
    setRefreshingAi(true);
    try {
      await fetch(getApiUrl("/api/v1/articles/ai-auto-publish?count_per_topic=3"), {
        method: "POST",
      });
      const res = await fetch(getApiUrl("/api/v1/articles?limit=30"));
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setArticles(data);
        }
      }
    } catch {
    } finally {
      setRefreshingAi(false);
    }
  };

  useEffect(() => {
    if (lang === "mn" || !articles || articles.length === 0) return;
    let cancelled = false;
    const sep = "\n###\n";
    const joinedTitles = articles.map((a) => a.title || "").join(sep);
    const joinedExcerpts = articles
      .map((a) => String(a.content || "").replace(/\s+/g, " ").slice(0, 180))
      .join(sep);

    Promise.all([
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: joinedTitles, targetLang: lang }),
      }).then((res) => (res.ok ? res.json() : null)),
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: joinedExcerpts, targetLang: lang }),
      }).then((res) => (res.ok ? res.json() : null)),
    ])
      .then(([titleData, excerptData]) => {
        if (cancelled) return;
        if (titleData?.translated) {
          const parts = String(titleData.translated).split(/###/);
          if (parts.length === articles.length) {
            const map: Record<number, string> = {};
            articles.forEach((a, idx) => {
              map[a.id] = parts[idx].trim() || a.title;
            });
            setTranslatedTitles(map);
          }
        }
        if (excerptData?.translated) {
          const parts = String(excerptData.translated).split(/###/);
          if (parts.length === articles.length) {
            const map: Record<number, string> = {};
            articles.forEach((a, idx) => {
              map[a.id] = parts[idx].trim() || a.content;
            });
            setTranslatedExcerpts(map);
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [lang, articles]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qTrim = searchQuery.trim();
    if (!qTrim) {
      setArticles(initialArticles);
      setSearchAd(null);
      return;
    }

    setLoading(true);
    fetch(getApiUrl(`/api/v1/articles/search?q=${encodeURIComponent(qTrim)}`))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data)) {
          setArticles(data);
        } else {
          const ql = qTrim.toLowerCase();
          setArticles(
            initialArticles.filter(
              (a) =>
                (a.title || "").toLowerCase().includes(ql) ||
                (a.content || "").toLowerCase().includes(ql)
            )
          );
        }
        setLoading(false);
      })
      .catch(() => {
        const ql = qTrim.toLowerCase();
        setArticles(
          initialArticles.filter(
            (a) =>
              (a.title || "").toLowerCase().includes(ql) ||
              (a.content || "").toLowerCase().includes(ql)
          )
        );
        setLoading(false);
      });

    fetch(getApiUrl(`/api/v1/ads/active?ad_type=search_top&keyword=${encodeURIComponent(qTrim)}`))
      .then((res) => (res.ok ? res.json() : null))
      .then((ads) => {
        setSearchAd(Array.isArray(ads) && ads.length > 0 ? ads[0] : null);
      })
      .catch(() => setSearchAd(null));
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
                  <Newspaper size={13} /> {nT.badge}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 bg-zinc-950/90 border border-zinc-800 px-3 py-1.5 rounded-full">
                  {nT.autoScheduleBadge}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                {nT.title}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">{nT.sub}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start">
              <button
                type="button"
                onClick={handleRefreshAiNews}
                disabled={refreshingAi}
                className="inline-flex items-center gap-2 bg-zinc-950/90 hover:bg-zinc-800 border border-[#03C75A]/40 text-[#03C75A] font-extrabold text-xs px-4 py-3 rounded-full transition disabled:opacity-60"
              >
                <RefreshCw size={14} className={refreshingAi ? "animate-spin" : ""} />
                🤖 {refreshingAi ? nT.refreshingBtn : nT.refreshBtn}
              </button>
              <Link
                href="/write"
                className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-5 py-3 rounded-full transition shadow-lg shadow-[#03C75A]/25"
              >
                <Edit3 size={14} /> {nT.postBtn}
              </Link>
            </div>
          </div>

          <form onSubmit={handleSearch} className="relative max-w-xl z-10">
            <div className="flex items-center bg-zinc-950/90 border border-zinc-800 rounded-2xl p-1.5">
              <Search size={17} className="text-zinc-400 mx-3 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={nT.searchPlaceholder}
                className="w-full bg-transparent text-white text-xs sm:text-sm focus:outline-none py-2"
              />
              <button
                type="submit"
                className="bg-[#03C75A] hover:bg-[#02b350] text-black font-black px-5 py-2 rounded-xl text-xs transition"
              >
                {nT.searchBtn}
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
              {localizeCategory(cat, lang)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-8">
            {searchAd && <AdSlotCard ad={searchAd} variant="search_top" />}

            {loading ? (
              <div className="text-center py-16 text-zinc-500 text-sm animate-pulse">
                {nT.loading}
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-500 text-sm">
                {nT.empty}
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
                            {nT.featuredPill} • {localizeCategory(leadArticle.category?.name, lang)}
                          </span>
                          <span className="text-[11px] font-bold bg-black/70 backdrop-blur-md text-zinc-200 px-3 py-1 rounded-full border border-white/10">
                            ~{leadArticle.read_minutes || 3} {nT.readTimeSuffix}
                          </span>
                        </div>

                        <div className="absolute bottom-6 left-6 right-6">
                          <h2 className="text-2xl sm:text-3xl font-black text-white group-hover:text-[#03C75A] transition leading-snug mb-2.5">
                            {lang !== "mn" && translatedTitles[leadArticle.id]
                              ? translatedTitles[leadArticle.id]
                              : leadArticle.title}
                          </h2>
                          <p className="text-zinc-300 text-xs sm:text-sm line-clamp-2 mb-4 max-w-3xl">
                            {lang !== "mn" && translatedExcerpts[leadArticle.id]
                              ? translatedExcerpts[leadArticle.id]
                              : leadArticle.content}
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
                              <Clock size={13} />{" "}
                              {new Date(leadArticle.created_at || Date.now()).toLocaleDateString()}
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
                    {gridArticles.map((article: any) => {
                      const titleText =
                        lang !== "mn" && translatedTitles[article.id]
                          ? translatedTitles[article.id]
                          : article.title;
                      return (
                        <Link key={article.id} href={`/article/${article.id}`} className="group block h-full">
                          <article className="bg-zinc-900/70 backdrop-blur-xl h-full rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 shadow-xl overflow-hidden">
                            <div>
                              <div className="relative h-44 w-full bg-zinc-800 overflow-hidden">
                                <img
                                  src={article.image_url || "/places/chinggis-museum.jpg"}
                                  alt={titleText}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
                                <span className="absolute top-3 left-3 text-[10px] font-black text-[#03C75A] uppercase tracking-wider bg-zinc-950/85 backdrop-blur-md border border-[#03C75A]/30 px-2.5 py-1 rounded-full">
                                  {localizeCategory(article.category?.name, lang)}
                                </span>
                                <span className="absolute bottom-2.5 right-3 text-[10px] font-bold text-zinc-200 bg-black/70 px-2 py-0.5 rounded-full">
                                  ~{article.read_minutes || 3} {nT.readTimeShort}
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
                                  {titleText}
                                </h3>
                                <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed">
                                  {lang !== "mn" && translatedExcerpts[article.id]
                                    ? translatedExcerpts[article.id]
                                    : article.content}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-xs text-zinc-500 px-5 py-3.5 border-t border-zinc-800/60">
                              <span className="flex items-center gap-1.5">
                                <Eye size={13} /> {article.views || 0}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Clock size={13} />{" "}
                                {new Date(article.created_at || Date.now()).toLocaleDateString()}
                              </span>
                            </div>
                          </article>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <WeatherWidget />

            {initialSidebarAd && <AdSlotCard ad={initialSidebarAd} variant="sidebar" />}

            <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-5">
              <div className="flex items-center gap-2 text-xs font-black text-[#03C75A] mb-2">
                <Sparkles size={14} /> {nT.sidebarTitle}
              </div>
              <p className="text-xs text-zinc-400 mb-4 leading-relaxed">{nT.sidebarDesc}</p>
              <Link
                href="/ads/create"
                className="w-full inline-flex items-center justify-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs py-2.5 rounded-xl border border-zinc-700 transition"
              >
                <Megaphone size={13} /> {nT.sidebarBtn}
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
