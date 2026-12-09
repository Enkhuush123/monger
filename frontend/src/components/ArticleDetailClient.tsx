"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/lib/i18n";
import { Clock, Eye, User, ArrowLeft, Sparkles, ArrowUpRight, Languages } from "lucide-react";

interface ArticleDetailClientProps {
  article: any;
  relatedArticles: any[];
  articleId?: string;
  isFallback?: boolean;
}

export default function ArticleDetailClient({
  article,
  relatedArticles,
  articleId,
  isFallback = false,
}: ArticleDetailClientProps) {
  const { lang, t } = useLanguage();
  const nT = t.news;

  const [currentArticle, setCurrentArticle] = useState<any>(article);
  const [currentRelated, setCurrentRelated] = useState<any[]>(relatedArticles);
  const [hasLiveArticle, setHasLiveArticle] = useState<boolean>(!isFallback);
  const [displayTitle, setDisplayTitle] = useState(article.title);
  const [displayContent, setDisplayContent] = useState(article.content);
  const [translating, setTranslating] = useState(false);
  const [isTranslated, setIsTranslated] = useState(false);
  const trackedIdRef = useRef<number | null>(null);

  useEffect(() => {
    setCurrentArticle(article);
    setCurrentRelated(relatedArticles);
    setHasLiveArticle(!isFallback);
  }, [article, relatedArticles, isFallback]);

  useEffect(() => {
    if (!isFallback || !articleId) return;
    let cancelled = false;

    Promise.all([
      fetch(getApiUrl(`/api/v1/articles/${articleId}`)).then((r) => (r.ok ? r.json() : null)),
      fetch(getApiUrl("/api/v1/articles?limit=6")).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([artData, listData]) => {
        if (cancelled) return;
        if (artData && artData.id) {
          setCurrentArticle(artData);
          setHasLiveArticle(true);
          if (lang === "mn") {
            setDisplayTitle(artData.title);
            setDisplayContent(artData.content);
          }
        }
        if (Array.isArray(listData) && listData.length > 0) {
          const activeId = artData?.id || Number(articleId);
          setCurrentRelated(
            listData.filter((a: any) => Number(a.id) !== Number(activeId)).slice(0, 3)
          );
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isFallback, articleId, lang]);

  useEffect(() => {
    const idNum = Number(currentArticle?.id);
    if (!hasLiveArticle || !idNum || trackedIdRef.current === idNum) return;
    trackedIdRef.current = idNum;

    fetch(getApiUrl(`/api/v1/articles/${idNum}/view`), { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (typeof data?.views === "number") {
          setCurrentArticle((prev: any) =>
            prev && Number(prev.id) === idNum ? { ...prev, views: data.views } : prev
          );
        }
      })
      .catch(() => {});
  }, [hasLiveArticle, currentArticle?.id]);

  useEffect(() => {
    if (lang === "mn") {
      setDisplayTitle(currentArticle.title);
      setDisplayContent(currentArticle.content);
      setIsTranslated(false);
      setTranslating(false);
      return;
    }

    let cancelled = false;
    setTranslating(true);

    Promise.all([
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: currentArticle.title || "", targetLang: lang }),
      }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: currentArticle.content || "", targetLang: lang }),
      }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([tRes, cRes]) => {
        if (cancelled) return;
        setDisplayTitle(tRes?.translated || currentArticle.title);
        setDisplayContent(cRes?.translated || currentArticle.content);
        setIsTranslated(Boolean(tRes?.translated || cRes?.translated));
        setTranslating(false);
      })
      .catch(() => {
        if (!cancelled) {
          setDisplayTitle(currentArticle.title);
          setDisplayContent(currentArticle.content);
          setTranslating(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [lang, currentArticle.title, currentArticle.content]);

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-4xl mx-auto pt-32 pb-24 px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 mb-6">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-[#03C75A] transition bg-zinc-900/80 px-4 py-2 rounded-full border border-zinc-800"
          >
            <ArrowLeft size={14} /> {nT.backToNews}
          </Link>
          <Link href="/" className="text-xs font-bold text-zinc-500 hover:text-white transition">
            {nT.backToHome}
          </Link>
        </div>

        <article className="bg-zinc-900/75 backdrop-blur-xl rounded-3xl border border-zinc-800/80 shadow-2xl relative overflow-hidden mb-12">
          {currentArticle.image_url && (
            <div className="relative h-64 sm:h-96 w-full bg-zinc-950 overflow-hidden">
              <img
                src={currentArticle.image_url}
                alt={displayTitle}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/30 to-transparent" />
            </div>
          )}

          <div className="p-8 sm:p-12 relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#03C75A]/10 blur-3xl pointer-events-none" />

            <header className="mb-8 border-b border-zinc-800/80 pb-6 relative z-10">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-[11px] font-black text-[#03C75A] uppercase tracking-wider bg-[#03C75A]/10 border border-[#03C75A]/20 px-3 py-1 rounded-full">
                  {localizeCategory(currentArticle.category?.name, lang)}
                </span>
                <span className="text-xs text-zinc-400 font-medium flex items-center gap-1">
                  <Sparkles size={12} className="text-[#03C75A]" /> ~{currentArticle.read_minutes || 3}{" "}
                  {nT.readTimeSuffix}
                </span>
                {translating && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 bg-sky-500/10 border border-sky-500/25 px-2.5 py-0.5 rounded-full animate-pulse">
                    <Languages size={11} /> {nT.translatingNote}
                  </span>
                )}
                {!translating && isTranslated && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
                    <Languages size={11} /> {nT.translatedBadge}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-white mb-5 leading-tight tracking-tight">
                {displayTitle}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 pt-2">
                <span className="flex items-center gap-1.5 text-zinc-300 font-medium">
                  <User size={14} className="text-[#03C75A]" />{" "}
                  {!currentArticle.author?.username ||
                  currentArticle.author.username === "monger_ai_news" ||
                  currentArticle.author.username === "monger_reporter"
                    ? lang === "mn"
                      ? "Monger Редакц"
                      : "Monger News"
                    : currentArticle.author.username}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Clock size={14} /> {new Date(currentArticle.created_at || Date.now()).toLocaleDateString()}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Eye size={14} /> {currentArticle.views ?? 0} {nT.viewsSuffix}
                </span>
              </div>
            </header>

            <div className="prose prose-invert max-w-none text-zinc-300 leading-relaxed text-base sm:text-lg whitespace-pre-wrap font-normal relative z-10">
              {displayContent}
            </div>
          </div>
        </article>

        {/* Related News */}
        {currentRelated.length > 0 && (
          <div>
            <h3 className="text-xl font-black text-white mb-5">{nT.relatedTitle}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {currentRelated.map((rel: any) => (
                <Link key={rel.id} href={`/article/${rel.id}`} className="group block">
                  <div className="bg-zinc-900/70 border border-zinc-800 hover:border-[#03C75A]/50 rounded-2xl overflow-hidden transition h-full flex flex-col justify-between">
                    <div>
                      {rel.image_url && (
                        <div className="h-32 w-full bg-zinc-800 overflow-hidden">
                          <img
                            src={rel.image_url}
                            alt={rel.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        </div>
                      )}
                      <div className="p-4">
                        <span className="text-[10px] font-black text-[#03C75A] uppercase block mb-1">
                          {localizeCategory(rel.category?.name, lang)}
                        </span>
                        <h4 className="font-bold text-sm text-white group-hover:text-[#03C75A] transition line-clamp-2">
                          {rel.title}
                        </h4>
                      </div>
                    </div>
                    <div className="px-4 pb-3 flex items-center justify-between text-[11px] text-zinc-500">
                      <span>
                        {rel.views ?? 0} {nT.viewsSuffix}
                      </span>
                      <ArrowUpRight size={13} className="text-[#03C75A]" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
