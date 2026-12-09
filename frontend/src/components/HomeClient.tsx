"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Hero3D from "@/components/Hero3D";
import WeatherWidget from "@/components/WeatherWidget";
import AdSlotCard from "@/components/AdSlotCard";
import TrendingWidgetClient from "@/components/TrendingWidgetClient";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/lib/i18n";
import {
  Eye,
  Clock,
  ChevronRight,
  Megaphone,
  Sparkles,
  Star,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

interface HomeClientProps {
  q: string;
  articles: any[];
  isFallback?: boolean;
  allBlogs: any[];
  primaryAd: any | null;
  searchTopAd: any | null;
  sidebarAd: any | null;
  featuredPlaces: any[];
  trends: any[];
}

export default function HomeClient({
  q,
  articles: initialArticles,
  isFallback = false,
  allBlogs,
  primaryAd,
  searchTopAd,
  sidebarAd,
  featuredPlaces,
  trends,
}: HomeClientProps) {
  const { lang, t } = useLanguage();
  const h = t.home;

  const [articles, setArticles] = useState<any[]>(initialArticles);
  const [translatedTitles, setTranslatedTitles] = useState<Record<number, string>>({});
  const [translatedExcerpts, setTranslatedExcerpts] = useState<Record<number, string>>({});

  useEffect(() => {
    setArticles(initialArticles);
  }, [initialArticles]);

  useEffect(() => {
    let cancelled = false;
    const refreshHomeArticles = () => {
      if (!isFallback && q) return;
      const endpoint = q
        ? `/api/v1/articles/search?q=${encodeURIComponent(q)}`
        : `/api/v1/articles?limit=6`;

      fetch(getApiUrl(endpoint))
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled || !Array.isArray(data) || data.length === 0) return;
          setArticles(q ? data : data.slice(0, 6));
        })
        .catch(() => {});
    };

    refreshHomeArticles();
    if (!q) {
      window.addEventListener("focus", refreshHomeArticles);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("focus", refreshHomeArticles);
    };
  }, [isFallback, q]);

  useEffect(() => {
    if (lang === "mn" || !articles || articles.length === 0) {
      return;
    }
    let cancelled = false;
    const sep = "\n###\n";
    const joinedTitles = articles.map((a: any) => a.title || "").join(sep);
    const joinedExcerpts = articles
      .map((a: any) => String(a.content || "").replace(/\s+/g, " ").slice(0, 180))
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
            articles.forEach((a: any, idx: number) => {
              map[a.id] = parts[idx].trim() || a.title;
            });
            setTranslatedTitles(map);
          }
        }
        if (excerptData?.translated) {
          const parts = String(excerptData.translated).split(/###/);
          if (parts.length === articles.length) {
            const map: Record<number, string> = {};
            articles.forEach((a: any, idx: number) => {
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

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header q={q} />

      {/* 3D HERO SECTION with Ambient Glow */}
      <section className="relative h-[340px] md:h-[420px] bg-gradient-to-b from-[#011409] via-[#052613] to-[#070b09] overflow-hidden flex items-center justify-center pt-16">
        <Hero3D />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#03c75a]/15 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-zinc-950/80 border border-zinc-800/80 px-4 py-1.5 rounded-full text-[11px] font-extrabold text-[#03C75A] mb-4 shadow-xl backdrop-blur-md">
            <Sparkles size={13} className="text-[#03C75A]" />
            {h.heroBadge}
          </div>

          <h1 className="text-3xl md:text-6xl font-black text-white tracking-tight mb-4 drop-shadow-2xl leading-tight">
            {h.heroTitle}
          </h1>
          <p className="text-sm md:text-lg text-zinc-300 max-w-xl mx-auto leading-relaxed">
            {h.heroSub}
          </p>
        </div>
      </section>

      {/* MAIN BENTO LAYOUT */}
      <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left/Main Column */}
        <div className="lg:col-span-3 space-y-10">
          {/* SPONSORED BANNER */}
          {primaryAd ? (
            <AdSlotCard ad={primaryAd} variant="banner" />
          ) : (
            <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#03C75A]/10 border border-[#03C75A]/20 text-[#03C75A] rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Megaphone size={22} />
                </div>
                <div>
                  <h4 className="font-extrabold text-white text-sm">{h.adCtaTitle}</h4>
                  <p className="text-xs text-zinc-400">{h.adCtaSub}</p>
                </div>
              </div>
              <Link
                href="/ads/create"
                className="whitespace-nowrap px-5 py-2.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-extrabold text-xs rounded-xl transition shadow-lg shadow-[#03C75A]/20 flex-shrink-0"
              >
                {h.adCtaBtn}
              </Link>
            </div>
          )}

          {/* NEWS SECTION */}
          <div>
            {q && searchTopAd && <AdSlotCard ad={searchTopAd} variant="search_top" />}

            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4 mb-6">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                {q ? `"${q}" ${h.searchResultSuffix}` : h.featuredNews}
              </h2>
              <Link
                href="/news"
                className="text-xs font-extrabold text-[#03C75A] hover:underline flex items-center gap-1 bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800"
              >
                {h.viewAllNews} <ChevronRight size={14} />
              </Link>
            </div>

            {articles.length === 0 ? (
              <div className="bg-zinc-900/50 backdrop-blur-xl p-12 text-center rounded-3xl border border-zinc-800">
                <p className="text-zinc-500 text-sm">{h.noNews}</p>
                {q && (
                  <Link href="/" className="text-[#03C75A] font-bold mt-3 inline-block hover:underline text-xs">
                    {h.viewAllNews}
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {articles.map((article: any) => {
                  const titleText =
                    lang !== "mn" && translatedTitles[article.id]
                      ? translatedTitles[article.id]
                      : article.title;
                  const excerptText =
                    lang !== "mn" && translatedExcerpts[article.id]
                      ? translatedExcerpts[article.id]
                      : article.content;
                  return (
                    <Link key={article.id} href={`/article/${article.id}`} className="group block h-full">
                      <article className="bg-zinc-900/60 backdrop-blur-xl h-full rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 shadow-[0_8px_30px_rgb(0,0,0,0.3)] hover:shadow-[0_15px_40px_rgba(3,199,90,0.1)] overflow-hidden">
                        <div>
                          {article.image_url && (
                            <div className="relative h-40 w-full bg-zinc-800 overflow-hidden">
                              <img
                                src={article.image_url}
                                alt={titleText}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-transparent to-transparent" />
                            </div>
                          )}
                          <div className="p-6 pb-2">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-[10px] font-black text-[#03C75A] uppercase tracking-wider bg-[#03C75A]/10 border border-[#03C75A]/20 px-2.5 py-0.5 rounded-md">
                                {localizeCategory(article.category?.name, lang)}
                              </span>
                              <span className="text-zinc-500 group-hover:text-[#03C75A] transition">
                                <ArrowUpRight size={16} />
                              </span>
                            </div>
                            <h3 className="text-lg font-black text-white mb-2 group-hover:text-[#03C75A] transition-colors line-clamp-2 leading-snug">
                              {titleText}
                            </h3>
                            <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed mb-4 font-normal">
                              {excerptText}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-zinc-500 px-6 py-4 border-t border-zinc-800/60">
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1.5">
                              <Eye size={13} /> {article.views ?? 0}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock size={13} /> {new Date(article.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <span className="text-[#03C75A] text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
                            {h.readMore} <ChevronRight size={13} />
                          </span>
                        </div>
                      </article>
                    </Link>
                  );
                })}
              </div>
            )}

            {!q && articles.length > 0 && (
              <div className="mt-6 text-center">
                <Link
                  href="/news"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-[#03C75A]/50 text-xs font-extrabold text-[#03C75A] transition shadow-lg"
                >
                  {h.readAllNewsBtn} <ChevronRight size={14} />
                </Link>
              </div>
            )}
          </div>

          {/* MONGER PLACE SHOWCASE */}
          <div className="pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <Link
                href="/concierge"
                className="group bg-gradient-to-br from-emerald-950/60 via-zinc-900 to-zinc-900 border border-[#03C75A]/30 hover:border-[#03C75A] rounded-3xl p-5 transition-all shadow-xl flex items-center justify-between gap-4"
              >
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-[#03C75A] bg-[#03C75A]/15 px-2.5 py-0.5 rounded-full mb-2">
                    <Sparkles size={10} /> {h.conciergeBannerBadge}
                  </span>
                  <h3 className="text-base font-black text-white group-hover:text-[#03C75A] transition">
                    {h.conciergeBannerTitle}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">{h.conciergeBannerSub}</p>
                </div>
                <ArrowUpRight size={20} className="text-[#03C75A] flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </Link>

              <Link
                href="/pricing"
                className="group bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950/20 border border-zinc-800 hover:border-amber-400/50 rounded-3xl p-5 transition-all shadow-xl flex items-center justify-between gap-4"
              >
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-amber-300 bg-amber-500/15 px-2.5 py-0.5 rounded-full mb-2">
                    {h.proBannerBadge}
                  </span>
                  <h3 className="text-base font-black text-white group-hover:text-amber-300 transition">
                    {h.proBannerTitle}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">{h.proBannerSub}</p>
                </div>
                <ArrowUpRight size={20} className="text-amber-400 flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </Link>
            </div>

            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider bg-[#03C75A]/10 text-[#03C75A] border border-[#03C75A]/20 px-2.5 py-0.5 rounded-full">
                    {h.placesSectionBadge}
                  </span>
                  <span className="text-xs text-zinc-500">{h.placesSectionSubBadge}</span>
                </div>
                <h2 className="text-2xl font-black text-white tracking-tight">{h.placesSectionTitle}</h2>
                <p className="text-xs text-zinc-400">{h.placesSectionSub}</p>
              </div>
              <Link
                href="/places"
                className="text-xs font-extrabold text-[#03C75A] hover:underline flex items-center gap-1 bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800"
              >
                {h.viewAll} <ChevronRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredPlaces.map((pl: any) => (
                <Link key={pl.id} href={`/places/${pl.id}`} className="group block">
                  <div className="bg-zinc-900/60 backdrop-blur-xl p-4 rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 flex items-center gap-4 hover:-translate-y-1 shadow-[0_8px_30px_rgb(0,0,0,0.3)] hover:shadow-[0_15px_40px_rgba(3,199,90,0.1)]">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden bg-zinc-800 flex-shrink-0 relative">
                      <img
                        src={pl.image_url || "/places/modern-nomads.webp"}
                        alt={pl.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-1 left-1 bg-black/70 backdrop-blur text-[9px] font-bold text-white px-1.5 py-0.2 rounded">
                        {pl.price_level}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] font-bold text-[#03C75A] uppercase bg-[#03C75A]/10 px-2 py-0.5 rounded">
                          {pl.category}
                        </span>
                        <div className="flex items-center gap-1 text-xs font-black text-amber-400">
                          <Star size={12} fill="currentColor" />
                          <span>{Number(pl.rating || 5).toFixed(1)}</span>
                          <span className="text-zinc-500 font-normal">({pl.review_count})</span>
                        </div>
                      </div>

                      <h4 className="font-extrabold text-sm text-white group-hover:text-[#03C75A] transition truncate">
                        {lang !== "mn" && pl.name_en ? pl.name_en : pl.name}
                      </h4>
                      <p className="text-xs text-zinc-400 truncate mb-2">{pl.address}</p>
                      <div className="flex items-center gap-2">
                        {pl.is_verified && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                            <ShieldCheck size={10} /> SmartPlace
                          </span>
                        )}
                        <span className="text-[10px] text-zinc-500 font-mono">{pl.working_hours}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* BLOGS SECTION */}
          <div className="pt-4">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4 mb-6">
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">{h.blogsSectionTitle}</h2>
                <p className="text-xs text-zinc-400">{h.blogsSectionSub}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/blogs"
                  className="text-xs font-extrabold text-zinc-300 hover:text-[#03C75A] flex items-center gap-1 bg-zinc-900 px-3.5 py-2 rounded-full border border-zinc-800 transition"
                >
                  {h.viewAll}
                </Link>
                <Link
                  href="/write/blog"
                  className="text-xs font-bold text-[#03C75A] hover:underline flex items-center gap-1 bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800"
                >
                  {h.openMyBlog} <ChevronRight size={14} />
                </Link>
              </div>
            </div>

            {allBlogs.length === 0 ? (
              <div className="bg-zinc-900/50 backdrop-blur-xl p-8 text-center rounded-3xl border border-zinc-800">
                <p className="text-zinc-500 text-xs">{h.noBlogs}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {allBlogs.map((post: any) => (
                  <Link
                    key={post.id}
                    href={`/blog/${encodeURIComponent(post.username || post.blog?.user?.username || "bat_tech")}?post=${post.id}`}
                    className="group block h-full"
                  >
                    <article className="bg-zinc-900/60 backdrop-blur-xl h-full rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 hover:-translate-y-1 shadow-[0_8px_30px_rgb(0,0,0,0.3)] hover:shadow-[0_15px_40px_rgba(3,199,90,0.1)] overflow-hidden flex flex-col justify-between">
                      <div>
                        {post.image_url && (
                          <div className="h-40 w-full bg-zinc-800 overflow-hidden">
                            <img
                              src={post.image_url}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        )}
                        <div className="p-6 pb-2">
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-xs font-bold text-[#03C75A] bg-[#03C75A]/10 px-2.5 py-1 rounded-md border border-[#03C75A]/20">
                              @{post.username || post.blog?.user?.username || "bat_tech"} •{" "}
                              {post.blog_title || post.blog?.title || "Monger Blog"}
                            </span>
                          </div>
                          <h3 className="text-lg font-black text-white mb-2 group-hover:text-[#03C75A] transition-colors line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-zinc-400 text-xs line-clamp-2 mb-4 leading-relaxed font-normal">
                            {post.content}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-zinc-500 px-6 py-4 border-t border-zinc-800/60">
                        <span className="flex items-center gap-1">
                          <Eye size={12} /> {post.views ?? 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {new Date(post.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Sidebar Widgets */}
        <div className="lg:col-span-1 space-y-6">
          <TrendingWidgetClient trends={trends} />

          {sidebarAd && <AdSlotCard ad={sidebarAd} variant="sidebar" />}

          <div className="bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-[#022210] p-6 rounded-3xl shadow-xl border border-zinc-800 text-left relative overflow-hidden group">
            <div className="absolute right-0 bottom-0 opacity-10 translate-x-3 translate-y-3 group-hover:scale-110 transition duration-500">
              <Megaphone size={110} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#03C75A] bg-[#03C75A]/10 px-2.5 py-0.5 rounded-full border border-[#03C75A]/20 mb-3 inline-block">
              {h.adsCardBadge}
            </span>
            <h3 className="font-black text-lg text-white mb-2">{h.adsCardTitle}</h3>
            <p className="text-zinc-400 text-xs mb-5 leading-relaxed font-normal">{h.adsCardSub}</p>
            <Link
              href="/ads/create"
              className="inline-block w-full text-center bg-[#03C75A] hover:bg-[#02b350] text-black font-extrabold py-3 px-4 rounded-xl text-xs transition shadow-lg shadow-[#03C75A]/25"
            >
              {h.adsCardBtn}
            </Link>
          </div>

          <WeatherWidget />
        </div>
      </main>
    </div>
  );
}
