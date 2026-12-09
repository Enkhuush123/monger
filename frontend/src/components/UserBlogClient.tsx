"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/lib/i18n";
import { Eye, Clock, ArrowLeft, Edit3, BookOpen } from "lucide-react";

interface UserBlogClientProps {
  username: string;
  blog: any;
  posts: any[];
  isFallback?: boolean;
}

export default function UserBlogClient({
  username,
  blog,
  posts,
  isFallback = false,
}: UserBlogClientProps) {
  const { lang, t } = useLanguage();

  const [currentBlog, setCurrentBlog] = useState<any>(blog);
  const [currentPosts, setCurrentPosts] = useState<any[]>(posts);
  const [hasLivePosts, setHasLivePosts] = useState<boolean>(!isFallback);
  const [blogTitle, setBlogTitle] = useState<string>(blog?.title || `${username}`);
  const [blogDesc, setBlogDesc] = useState<string>(blog?.description || "");
  const [translatedPosts, setTranslatedPosts] = useState<
    Record<number, { title: string; content: string }>
  >({});
  const trackedPostIdsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    setCurrentBlog(blog);
    setCurrentPosts(posts);
    setHasLivePosts(!isFallback);
  }, [blog, posts, isFallback]);

  useEffect(() => {
    if (!isFallback) return;
    let cancelled = false;
    Promise.all([
      fetch(getApiUrl(`/api/v1/blogs/${encodeURIComponent(username)}`)).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(getApiUrl(`/api/v1/blogs/${encodeURIComponent(username)}/posts`)).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([bData, pData]) => {
        if (cancelled) return;
        if (bData && bData.title) setCurrentBlog(bData);
        if (Array.isArray(pData)) {
          setCurrentPosts(pData);
          setHasLivePosts(true);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isFallback, username]);

  useEffect(() => {
    if (!hasLivePosts || currentPosts.length === 0) return;
    const untracked = currentPosts.filter((p: any) => p?.id && !trackedPostIdsRef.current.has(p.id));
    if (untracked.length === 0) return;

    untracked.forEach((p: any) => trackedPostIdsRef.current.add(p.id));

    Promise.all(
      untracked.map((p: any) =>
        fetch(getApiUrl(`/api/v1/blogs/posts/${p.id}/view`), { method: "POST" })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    ).then((results) => {
      const viewMap = new Map<number, number>();
      results.forEach((res) => {
        if (res?.id && typeof res.views === "number") {
          viewMap.set(res.id, res.views);
        }
      });
      if (viewMap.size > 0) {
        setCurrentPosts((prev) =>
          prev.map((p: any) =>
            viewMap.has(p.id) ? { ...p, views: viewMap.get(p.id) } : p
          )
        );
      }
    });
  }, [hasLivePosts, currentPosts]);

  useEffect(() => {
    const rawTitle = currentBlog?.title || `${username}`;
    const rawDesc = currentBlog?.description || "";
    if (lang === "mn") {
      setBlogTitle(rawTitle);
      setBlogDesc(rawDesc);
      return;
    }

    let cancelled = false;
    const jobs: Promise<void>[] = [];

    if (rawTitle) {
      jobs.push(
        fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: rawTitle, targetLang: lang }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (!cancelled && d?.translated) setBlogTitle(d.translated);
          })
          .catch(() => {})
      );
    }

    if (rawDesc) {
      jobs.push(
        fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: rawDesc, targetLang: lang }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (!cancelled && d?.translated) setBlogDesc(d.translated);
          })
          .catch(() => {})
      );
    }

    if (currentPosts.length > 0) {
      const sep = "\n###\n";
      const joinedTitles = currentPosts.map((p: any) => p.title || "").join(sep);
      const joinedContents = currentPosts
        .map((p: any) => String(p.content || "").slice(0, 500))
        .join(sep);

      jobs.push(
        Promise.all([
          fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: joinedTitles, targetLang: lang }),
          }).then((r) => (r.ok ? r.json() : null)),
          fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: joinedContents, targetLang: lang }),
          }).then((r) => (r.ok ? r.json() : null)),
        ])
          .then(([tData, cData]) => {
            if (cancelled) return;
            const tParts = tData?.translated ? String(tData.translated).split(/###/) : [];
            const cParts = cData?.translated ? String(cData.translated).split(/###/) : [];
            const nextMap: Record<number, { title: string; content: string }> = {};
            currentPosts.forEach((p: any, idx: number) => {
              nextMap[p.id] = {
                title: (tParts[idx] || "").trim() || p.title,
                content: (cParts[idx] || "").trim() || p.content,
              };
            });
            setTranslatedPosts(nextMap);
          })
          .catch(() => {})
      );
    }

    Promise.all(jobs);

    return () => {
      cancelled = true;
    };
  }, [lang, currentBlog, currentPosts, username]);

  const totalViews = currentPosts.reduce((sum: number, p: any) => sum + (Number(p.views) || 0), 0);
  const avatarInitial = (username || "M").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      {/* Clean Dark-Glass Profile Header (Zero Clipping) */}
      <section className="relative pt-28 pb-10 px-4 sm:px-6 border-b border-zinc-800/80 bg-gradient-to-b from-[#011a0c]/80 via-[#051a0f]/50 to-[#070b09]">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-[#03C75A] transition bg-zinc-900/80 px-4 py-2 rounded-full border border-zinc-800 mb-6"
          >
            <ArrowLeft size={14} /> {t.blogs.title}
          </Link>

          <div className="bg-zinc-900/75 backdrop-blur-2xl border border-zinc-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="flex items-start gap-4 sm:gap-5 min-w-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-[#03C75A] to-emerald-400 flex items-center justify-center text-black font-black text-2xl sm:text-3xl shadow-lg shadow-[#03C75A]/25 flex-shrink-0">
                  {avatarInitial}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/25 px-3 py-1 rounded-full">
                      @{username}
                    </span>
                    <span className="text-[11px] font-bold text-zinc-400 bg-zinc-950 border border-zinc-800 px-3 py-1 rounded-full">
                      {t.blogs.badge}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight break-words">
                    {blogTitle}
                  </h1>

                  {blogDesc && (
                    <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl mt-2.5">
                      {blogDesc}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 mt-4 pt-3 border-t border-zinc-800/80">
                    <span className="inline-flex items-center gap-1.5 font-bold text-zinc-200">
                      <BookOpen size={13} className="text-[#03C75A]" />
                      {currentPosts.length} {t.nav.blogs}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Eye size={13} className="text-[#03C75A]" />
                      {totalViews.toLocaleString()} {t.news.viewsSuffix}
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/write/blog"
                className="inline-flex items-center justify-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-5 py-3 rounded-full transition shadow-lg shadow-[#03C75A]/20 flex-shrink-0 self-start"
              >
                <Edit3 size={14} /> {t.blogs.writeBtn}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-xl font-black text-white">
              {t.nav.blogs} ({currentPosts.length})
            </h2>
          </div>

          {currentPosts.length === 0 ? (
            <div className="bg-zinc-900/50 backdrop-blur-xl p-12 text-center rounded-3xl border border-zinc-800">
              <p className="text-zinc-500 text-sm mb-4">{t.blogs.empty}</p>
              <Link
                href="/write/blog"
                className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-5 py-2.5 rounded-full transition"
              >
                <Edit3 size={14} /> {t.blogs.writeBtn}
              </Link>
            </div>
          ) : (
            currentPosts.map((post: any) => {
              const postTitleText =
                lang !== "mn" && translatedPosts[post.id]?.title
                  ? translatedPosts[post.id].title
                  : post.title;
              const postContentText =
                lang !== "mn" && translatedPosts[post.id]?.content
                  ? translatedPosts[post.id].content
                  : post.content;

              return (
                <article
                  key={post.id}
                  className="bg-zinc-900/60 backdrop-blur-xl rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 shadow-xl overflow-hidden"
                >
                  {post.image_url && (
                    <div className="h-52 w-full bg-zinc-800 overflow-hidden">
                      <img
                        src={post.image_url}
                        alt={postTitleText}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {post.topic && (
                        <span className="text-[10px] font-black uppercase bg-[#03C75A]/15 text-[#03C75A] border border-[#03C75A]/25 px-2.5 py-0.5 rounded-full">
                          {localizeCategory(post.topic, lang)}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs text-zinc-500">
                        <Clock size={12} />{" "}
                        {new Date(post.created_at || Date.now()).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-zinc-500">
                        <Eye size={12} /> {post.views ?? 0}
                      </span>
                    </div>
                    <h3 className="text-xl font-extrabold text-white mb-3 hover:text-[#03C75A] transition">
                      {postTitleText}
                    </h3>
                    <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                      {postContentText}
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
