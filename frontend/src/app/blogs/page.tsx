"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import { DEFAULT_BLOGS } from "@/lib/fallbackData";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/lib/i18n";
import {
  BookOpen,
  Search,
  Eye,
  Clock,
  Edit3,
  ArrowUpRight,
  User,
  Heart,
  X,
  Share2,
  Check,
  Sparkles,
  Languages,
} from "lucide-react";

const BLOG_TOPICS = ["Бүгд", "Технологи", "Аялал", "Кофе & Хоол", "Бизнес", "Стартап"];

export default function BlogsDirectoryPage() {
  const { lang, t } = useLanguage();
  const bT = t.blogs;

  const [posts, setPosts] = useState<any[]>(DEFAULT_BLOGS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("Бүгд");
  const [loading, setLoading] = useState(false);
  const [activePost, setActivePost] = useState<any>(null);
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({});
  const [copiedShare, setCopiedShare] = useState(false);

  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState("");
  const [translatingModal, setTranslatingModal] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(getApiUrl("/api/v1/blogs/all/posts"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPosts(data);
        }
        setLoading(false);
      })
      .catch(() => {
        setPosts(DEFAULT_BLOGS);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!activePost) return;
    if (lang === "mn") {
      setModalTitle(activePost.title);
      setModalContent(activePost.content);
      setTranslatingModal(false);
      return;
    }

    let cancelled = false;
    setTranslatingModal(true);
    setModalTitle(activePost.title);
    setModalContent(activePost.content);

    Promise.all([
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: activePost.title || "", targetLang: lang }),
      }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: activePost.content || "", targetLang: lang }),
      }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([tRes, cRes]) => {
        if (cancelled) return;
        if (tRes?.translated) setModalTitle(tRes.translated);
        if (cRes?.translated) setModalContent(cRes.translated);
        setTranslatingModal(false);
      })
      .catch(() => {
        if (!cancelled) setTranslatingModal(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activePost, lang]);

  const filtered = posts.filter((p) => {
    const topicMatch =
      selectedTopic === "Бүгд" || (p.topic || "Технологи") === selectedTopic;
    if (!topicMatch) return false;

    if (!searchQuery.trim()) return true;
    const ql = searchQuery.toLowerCase();
    const uname = (p.username || p.blog?.user?.username || "").toLowerCase();
    const btitle = (p.blog_title || p.blog?.title || "").toLowerCase();
    return (
      (p.title || "").toLowerCase().includes(ql) ||
      (p.content || "").toLowerCase().includes(ql) ||
      uname.includes(ql) ||
      btitle.includes(ql)
    );
  });

  const uniqueCreators = Array.from(
    new Map(
      posts.map((p) => {
        const u = p.username || p.blog?.user?.username || "bat_tech";
        const b = p.blog_title || p.blog?.title || "Monger Blog";
        return [u, { username: u, blogTitle: b }];
      })
    ).values()
  );

  const featuredPost = filtered.length > 0 ? filtered[0] : null;
  const gridPosts = filtered.length > 1 ? filtered.slice(1) : [];

  const handleOpenPost = async (post: any) => {
    setActivePost(post);
    if (!post?.id) return;
    try {
      const res = await fetch(getApiUrl(`/api/v1/blogs/posts/${post.id}/view`), {
        method: "POST",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (typeof data?.views === "number") {
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, views: data.views } : p))
        );
        setActivePost((curr: any) =>
          curr && curr.id === post.id ? { ...curr, views: data.views } : curr
        );
      }
    } catch {}
  };

  const toggleLike = async (id: number) => {
    if (likedIds[id]) return;
    setLikedIds((prev) => ({ ...prev, [id]: true }));
    try {
      const res = await fetch(getApiUrl(`/api/v1/blogs/posts/${id}/like`), {
        method: "POST",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (typeof data?.likes === "number") {
        setPosts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, likes: data.likes } : p))
        );
        setActivePost((curr: any) =>
          curr && curr.id === id ? { ...curr, likes: data.likes } : curr
        );
      }
    } catch {}
  };

  const handleSharePost = (post: any) => {
    const username = post.username || post.blog?.user?.username || "bat_tech";
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/blog/${username}`
        : `/blog/${username}`;
    navigator.clipboard.writeText(url);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-6xl mx-auto pt-28 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="relative bg-zinc-900/75 backdrop-blur-2xl border border-zinc-800 rounded-3xl p-6 sm:p-10 mb-8 shadow-2xl overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#03C75A]/15 blur-3xl rounded-full pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/25 px-3.5 py-1.5 rounded-full mb-3">
                <BookOpen size={13} /> {bT.badge}
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                {bT.title}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">{bT.sub}</p>
            </div>

            <Link
              href="/write/blog"
              className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-5 py-3 rounded-full transition shadow-lg shadow-[#03C75A]/25 self-start"
            >
              <Edit3 size={14} /> {bT.writeBtn}
            </Link>
          </div>

          <div className="relative max-w-xl z-10 flex items-center bg-zinc-950/90 border border-zinc-800 rounded-2xl p-1.5">
            <Search size={17} className="text-zinc-400 mx-3 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={bT.searchPlaceholder}
              className="w-full bg-transparent text-white text-xs sm:text-sm focus:outline-none py-2 pr-3"
            />
          </div>
        </div>

        {/* Creators Strip */}
        {uniqueCreators.length > 0 && (
          <div className="mb-6">
            <div className="text-[11px] font-black uppercase tracking-wider text-zinc-500 mb-2.5 flex items-center gap-1.5">
              <Sparkles size={12} className="text-[#03C75A]" /> {bT.creatorsTitle}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {uniqueCreators.map((c) => (
                <Link
                  key={c.username}
                  href={`/blog/${c.username}`}
                  className="flex items-center gap-2 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 hover:border-[#03C75A]/50 px-3.5 py-2 rounded-2xl text-xs font-bold text-zinc-200 whitespace-nowrap transition"
                >
                  <span className="w-6 h-6 rounded-full bg-[#03C75A]/20 text-[#03C75A] flex items-center justify-center text-[11px] font-black">
                    {c.username[0]?.toUpperCase()}
                  </span>
                  <span>@{c.username}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Topic Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
          {BLOG_TOPICS.map((topic) => (
            <button
              key={topic}
              onClick={() => setSelectedTopic(topic)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                selectedTopic === topic
                  ? "bg-[#03C75A] text-black shadow-md shadow-[#03C75A]/20"
                  : "bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              {localizeCategory(topic, lang)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-16 text-zinc-500 text-sm animate-pulse">
            {bT.loading}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-500 text-sm">
            {bT.empty}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured Top Blog Hero */}
            {featuredPost && (
              <div
                onClick={() => handleOpenPost(featuredPost)}
                className={`cursor-pointer group bg-zinc-900/75 border border-zinc-800 hover:border-[#03C75A]/60 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 ${
                  featuredPost.image_url ? "md:grid-cols-2" : ""
                } transition`}
              >
                {featuredPost.image_url && (
                  <div className="relative h-60 md:h-auto bg-zinc-800 overflow-hidden">
                    <img
                      src={featuredPost.image_url}
                      alt={featuredPost.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-4 left-4 text-[10px] font-black uppercase bg-[#03C75A] text-black px-3 py-1 rounded-full">
                      {bT.featuredBadge}
                      {featuredPost.topic ? ` • ${localizeCategory(featuredPost.topic, lang)}` : ""}
                    </span>
                  </div>
                )}
                <div className="p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    {!featuredPost.image_url && (
                      <span className="inline-block text-[10px] font-black uppercase bg-[#03C75A] text-black px-3 py-1 rounded-full mb-3">
                        {bT.featuredBadge}
                        {featuredPost.topic ? ` • ${localizeCategory(featuredPost.topic, lang)}` : ""}
                      </span>
                    )}
                    <div className="flex items-center gap-2 text-xs font-bold text-[#03C75A] mb-3">
                      <User size={13} /> @{featuredPost.username || featuredPost.blog?.user?.username || "bat_tech"} •{" "}
                      {featuredPost.blog_title || featuredPost.blog?.title || "Monger Blog"}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-white group-hover:text-[#03C75A] transition mb-3 leading-snug">
                      {featuredPost.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 line-clamp-3 leading-relaxed mb-6">
                      {featuredPost.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Eye size={13} /> {featuredPost.views ?? 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={13} /> ~{featuredPost.read_minutes || 4} {bT.readMin}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 bg-[#03C75A] text-black font-black text-xs px-4 py-2 rounded-full">
                      {bT.readFullBtn} <ArrowUpRight size={13} />
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Blog Cards Grid */}
            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post: any) => {
                  const username = post.username || post.blog?.user?.username || "bat_tech";
                  const blogTitle = post.blog_title || post.blog?.title || "Monger Blog";
                  const liked = Boolean(likedIds[post.id]);
                  const likeCount = post.likes ?? 0;

                  return (
                    <article
                      key={post.id}
                      onClick={() => handleOpenPost(post)}
                      className="cursor-pointer group bg-zinc-900/70 backdrop-blur-xl rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 shadow-xl overflow-hidden"
                    >
                      <div>
                        {post.image_url && (
                          <div className="relative h-44 w-full bg-zinc-800 overflow-hidden">
                            <img
                              src={post.image_url}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-transparent to-transparent" />
                            <span className="absolute top-3 left-3 text-[10px] font-black text-[#03C75A] uppercase bg-zinc-950/85 backdrop-blur-md px-2.5 py-1 rounded-full border border-[#03C75A]/30">
                              {localizeCategory(post.topic || "Блог", lang)}
                            </span>
                            <span className="absolute bottom-2.5 right-3 text-[10px] font-bold text-zinc-200 bg-black/70 px-2 py-0.5 rounded-full">
                              ~{post.read_minutes || 3} {bT.readMin}
                            </span>
                          </div>
                        )}

                        <div className="p-5">
                          {!post.image_url && (
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <span className="text-[10px] font-black text-[#03C75A] uppercase bg-[#03C75A]/10 px-2.5 py-1 rounded-full border border-[#03C75A]/25">
                                {localizeCategory(post.topic || "Блог", lang)}
                              </span>
                              <span className="text-[10px] font-bold text-zinc-400">
                                ~{post.read_minutes || 3} {bT.readMin}
                              </span>
                            </div>
                          )}
                          <div className="text-[11px] font-bold text-zinc-400 mb-2 truncate">
                            @{username} • {blogTitle}
                          </div>
                          <h3 className="text-base font-black text-white mb-2 group-hover:text-[#03C75A] transition line-clamp-2 leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-zinc-400 text-xs line-clamp-3 leading-relaxed">
                            {post.content}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-zinc-500 px-5 py-3.5 border-t border-zinc-800/60">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Eye size={13} /> {post.views ?? 0}
                          </span>
                          <span className={`flex items-center gap-1 ${liked ? "text-rose-400" : ""}`}>
                            <Heart size={13} fill={liked ? "currentColor" : "none"} /> {likeCount}
                          </span>
                        </div>
                        <span className="text-[#03C75A] font-extrabold text-[11px] flex items-center gap-1">
                          {bT.readShortBtn} <ArrowUpRight size={13} />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Distraction-Free Full-Article Reader Modal */}
      {activePost && (
        <div
          onClick={() => setActivePost(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-zinc-900 border border-zinc-700/80 rounded-3xl shadow-2xl"
          >
            <button
              onClick={() => setActivePost(null)}
              className="sticky top-4 float-right mr-4 mt-4 z-20 p-2 rounded-full bg-zinc-950/90 hover:bg-zinc-800 text-zinc-200 border border-zinc-700"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            {activePost.image_url && (
              <div className="h-56 sm:h-72 w-full bg-zinc-950 overflow-hidden">
                <img
                  src={activePost.image_url}
                  alt={modalTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-[10px] font-black uppercase bg-[#03C75A]/15 text-[#03C75A] border border-[#03C75A]/30 px-3 py-1 rounded-full">
                  {localizeCategory(activePost.topic || "Блог", lang)}
                </span>
                <span className="text-xs text-zinc-400">
                  ~{activePost.read_minutes || 4} {bT.readMin}
                </span>
                {translatingModal && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 bg-sky-500/10 border border-sky-500/25 px-2.5 py-0.5 rounded-full animate-pulse">
                    <Languages size={11} /> {bT.translatingNote}
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 leading-tight">
                {modalTitle || activePost.title}
              </h2>

              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-zinc-800">
                <Link
                  href={`/blog/${activePost.username || activePost.blog?.user?.username || "bat_tech"}`}
                  className="inline-flex items-center gap-2 text-xs font-extrabold text-[#03C75A] hover:underline"
                >
                  <User size={14} /> @{activePost.username || activePost.blog?.user?.username || "bat_tech"} •{" "}
                  {activePost.blog_title || activePost.blog?.title || "Monger Blog"} →
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleLike(activePost.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                      likedIds[activePost.id]
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                        : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:text-white"
                    }`}
                  >
                    <Heart size={13} fill={likedIds[activePost.id] ? "currentColor" : "none"} />
                    {activePost.likes ?? 0}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSharePost(activePost)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition"
                  >
                    {copiedShare ? <Check size={13} className="text-[#03C75A]" /> : <Share2 size={13} />}
                    {copiedShare ? bT.copiedBtn : bT.shareBtn}
                  </button>
                </div>
              </div>

              <div className="text-zinc-300 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                {modalContent || activePost.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
