"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import { matchesMnQuery } from "@/lib/mnSearch";
import { useLanguage } from "@/context/LanguageContext";
import { Lang, localizeCategory } from "@/lib/i18n";
import {
  Eye,
  Clock,
  ArrowLeft,
  Edit3,
  BookOpen,
  Heart,
  MessageSquare,
  Share2,
  Check,
  Search,
  UserPlus,
  UserCheck,
  Users,
  Send,
  ChevronRight,
} from "lucide-react";

interface UserBlogClientProps {
  username: string;
  blog: any;
  posts: any[];
  isFallback?: boolean;
  initialPostId?: number | null;
}

function resolveInitialPostId(
  list: any[],
  preferredId: number | null | undefined
): number | null {
  if (!Array.isArray(list) || list.length === 0) return null;
  if (
    preferredId != null &&
    list.some((p) => Number(p.id) === Number(preferredId))
  ) {
    return Number(preferredId);
  }
  return list[0].id ?? null;
}

const NAVER_BLOG_UI: Record<Lang, {
  follow: string;
  following: string;
  postsLabel: string;
  viewsLabel: string;
  followersLabel: string;
  searchPlaceholder: string;
  allPostsTitle: string;
  commentsTitle: string;
  commentNamePlaceholder: string;
  commentBodyPlaceholder: string;
  commentSubmit: string;
  commentSubmitting: string;
  noComments: string;
  shareBtn: string;
  copiedBtn: string;
  readTimeSuffix: string;
}> = {
  mn: {
    follow: "Дагах",
    following: "Дагасан ✓",
    postsLabel: "Нийтлэл",
    viewsLabel: "Үзэлт",
    followersLabel: "Дагагч",
    searchPlaceholder: "Энэ блогоос хайх (Кирилл / Латин)...",
    allPostsTitle: "Блогийн бүх нийтлэл",
    commentsTitle: "Сэтгэгдэл",
    commentNamePlaceholder: "Таны нэр (заавал биш)",
    commentBodyPlaceholder: "Нийтлэлийн талаар сэтгэгдлээ бичээрэй...",
    commentSubmit: "Илгээх",
    commentSubmitting: "Илгээж байна...",
    noComments: "Одоогоор сэтгэгдэл алга. Анхны сэтгэгдлийг үлдээгээрэй!",
    shareBtn: "Хуваалцах",
    copiedBtn: "Хууллаа ✓",
    readTimeSuffix: "мин",
  },
  ko: {
    follow: "이웃추가",
    following: "이웃됨 ✓",
    postsLabel: "게시글",
    viewsLabel: "조회수",
    followersLabel: "구독자",
    searchPlaceholder: "블로그 내 검색...",
    allPostsTitle: "전체 글 목록",
    commentsTitle: "댓글",
    commentNamePlaceholder: "이름 또는 닉네임 (선택)",
    commentBodyPlaceholder: "글에 대한 따뜻한 댓글을 남겨주세요...",
    commentSubmit: "등록",
    commentSubmitting: "등록 중...",
    noComments: "아직 댓글이 없습니다. 첫 댓글을 남겨보세요!",
    shareBtn: "공유",
    copiedBtn: "복사됨 ✓",
    readTimeSuffix: "분",
  },
  en: {
    follow: "Follow",
    following: "Following ✓",
    postsLabel: "Posts",
    viewsLabel: "Views",
    followersLabel: "Followers",
    searchPlaceholder: "Search in this blog...",
    allPostsTitle: "All Posts in This Blog",
    commentsTitle: "Comments",
    commentNamePlaceholder: "Your name (optional)",
    commentBodyPlaceholder: "Write a comment on this post...",
    commentSubmit: "Post",
    commentSubmitting: "Posting...",
    noComments: "No comments yet. Start the conversation!",
    shareBtn: "Share",
    copiedBtn: "Copied ✓",
    readTimeSuffix: "min",
  },
  ja: {
    follow: "フォロー",
    following: "フォロー中 ✓",
    postsLabel: "記事",
    viewsLabel: "閲覧数",
    followersLabel: "フォロワー",
    searchPlaceholder: "このブログ内を検索...",
    allPostsTitle: "このブログの記事一覧",
    commentsTitle: "コメント",
    commentNamePlaceholder: "お名前（任意）",
    commentBodyPlaceholder: "記事へのコメントを書く...",
    commentSubmit: "送信",
    commentSubmitting: "送信中...",
    noComments: "まだコメントがありません。最初のコメントを残しましょう！",
    shareBtn: "シェア",
    copiedBtn: "コピー済み ✓",
    readTimeSuffix: "分",
  },
};

export default function UserBlogClient({
  username,
  blog,
  posts,
  isFallback = false,
  initialPostId = null,
}: UserBlogClientProps) {
  const { lang, t } = useLanguage();
  const ui = NAVER_BLOG_UI[lang];

  const [currentBlog, setCurrentBlog] = useState<any>(blog);
  const [currentPosts, setCurrentPosts] = useState<any[]>(posts);
  const [hasLivePosts, setHasLivePosts] = useState<boolean>(!isFallback);
  const [activePostId, setActivePostId] = useState<number | null>(() =>
    resolveInitialPostId(posts, initialPostId)
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [followed, setFollowed] = useState<boolean>(false);
  const [followerCount, setFollowerCount] = useState<number>(blog?.followers ?? 0);
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({});
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  const [blogTitle, setBlogTitle] = useState<string>(blog?.title || `${username}`);
  const [blogDesc, setBlogDesc] = useState<string>(blog?.description || "");
  const [translatedPosts, setTranslatedPosts] = useState<
    Record<number, { title: string; content: string }>
  >({});

  // Real-time comments state for the active post
  const [comments, setComments] = useState<any[]>([]);
  const [commentAuthor, setCommentAuthor] = useState<string>("");
  const [commentBody, setCommentBody] = useState<string>("");
  const [commentSubmitting, setCommentSubmitting] = useState<boolean>(false);

  const trackedPostIdsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    setCurrentBlog(blog);
    setCurrentPosts(posts);
    setHasLivePosts(!isFallback);
    setFollowerCount(blog?.followers ?? 0);
    if (posts && posts.length > 0) {
      setActivePostId(resolveInitialPostId(posts, initialPostId));
    }
  }, [blog, posts, isFallback, initialPostId]);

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
        if (bData && bData.title) {
          setCurrentBlog(bData);
          setFollowerCount(bData.followers ?? 0);
        }
        if (Array.isArray(pData)) {
          setCurrentPosts(pData);
          setHasLivePosts(true);
          if (pData.length > 0) {
            setActivePostId(resolveInitialPostId(pData, initialPostId));
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isFallback, username, initialPostId]);

  const filteredPosts = useMemo(() => {
    if (!searchQuery.trim()) return currentPosts;
    return currentPosts.filter((p: any) =>
      matchesMnQuery([p.title, p.content, p.topic], searchQuery)
    );
  }, [currentPosts, searchQuery]);

  const activePost = useMemo(() => {
    return (
      filteredPosts.find((p: any) => p.id === activePostId) ||
      currentPosts.find((p: any) => p.id === activePostId) ||
      filteredPosts[0] ||
      currentPosts[0] ||
      null
    );
  }, [filteredPosts, currentPosts, activePostId]);

  // Real-time view tracking whenever an active post is opened
  useEffect(() => {
    if (!hasLivePosts || !activePost?.id) return;
    const pid = Number(activePost.id);
    if (!pid || trackedPostIdsRef.current.has(pid)) return;
    trackedPostIdsRef.current.add(pid);

    fetch(getApiUrl(`/api/v1/blogs/posts/${pid}/view`), { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (typeof data?.views === "number") {
          setCurrentPosts((prev) =>
            prev.map((p: any) => (p.id === pid ? { ...p, views: data.views } : p))
          );
        }
      })
      .catch(() => {});
  }, [hasLivePosts, activePost?.id]);

  // Load real comments for activePost
  useEffect(() => {
    if (!hasLivePosts || !activePost?.id) {
      setComments([]);
      return;
    }
    let cancelled = false;
    fetch(getApiUrl(`/api/v1/blogs/posts/${activePost.id}/comments`))
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) {
          setComments(data);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [hasLivePosts, activePost?.id]);

  // Translate blog info & active post when lang !== "mn"
  useEffect(() => {
    const rawTitle = currentBlog?.title || `${username}`;
    const rawDesc = currentBlog?.description || "";
    if (lang === "mn") {
      setBlogTitle(rawTitle);
      setBlogDesc(rawDesc);
      return;
    }

    let cancelled = false;
    if (rawTitle) {
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawTitle, targetLang: lang }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!cancelled && d?.translated) setBlogTitle(d.translated);
        })
        .catch(() => {});
    }
    if (rawDesc) {
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawDesc, targetLang: lang }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!cancelled && d?.translated) setBlogDesc(d.translated);
        })
        .catch(() => {});
    }

    if (activePost?.id) {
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
        .then(([tData, cData]) => {
          if (cancelled) return;
          setTranslatedPosts((prev) => ({
            ...prev,
            [activePost.id]: {
              title: tData?.translated || activePost.title,
              content: cData?.translated || activePost.content,
            },
          }));
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [lang, currentBlog, activePost?.id, activePost?.title, activePost?.content, username]);

  const handleFollow = async () => {
    if (followed) return;
    setFollowed(true);
    setFollowerCount((c) => c + 1);
    try {
      const res = await fetch(getApiUrl(`/api/v1/blogs/${encodeURIComponent(username)}/follow`), {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.followers === "number") {
          setFollowerCount(data.followers);
        }
      }
    } catch {}
  };

  const handleLikePost = async (pid: number) => {
    if (likedIds[pid]) return;
    setLikedIds((prev) => ({ ...prev, [pid]: true }));
    setCurrentPosts((prev) =>
      prev.map((p: any) => (p.id === pid ? { ...p, likes: (p.likes ?? 0) + 1 } : p))
    );
    try {
      const res = await fetch(getApiUrl(`/api/v1/blogs/posts/${pid}/like`), {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.likes === "number") {
          setCurrentPosts((prev) =>
            prev.map((p: any) => (p.id === pid ? { ...p, likes: data.likes } : p))
          );
        }
      }
    } catch {}
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost?.id || !commentBody.trim() || commentSubmitting) return;
    setCommentSubmitting(true);
    try {
      const res = await fetch(getApiUrl(`/api/v1/blogs/posts/${activePost.id}/comments`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: commentAuthor.trim() || null,
          content: commentBody.trim(),
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setComments((prev) => [created, ...prev]);
        setCommentBody("");
      }
    } catch {
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleShare = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  const selectPost = (pid: number) => {
    setActivePostId(pid);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 180, behavior: "smooth" });
    }
  };

  const totalViews = currentPosts.reduce((sum: number, p: any) => sum + (Number(p.views) || 0), 0);
  const avatarInitial = (username || "M").charAt(0).toUpperCase();

  const activeTitle =
    activePost && lang !== "mn" && translatedPosts[activePost.id]?.title
      ? translatedPosts[activePost.id].title
      : activePost?.title || "";
  const activeContent =
    activePost && lang !== "mn" && translatedPosts[activePost.id]?.content
      ? translatedPosts[activePost.id].content
      : activePost?.content || "";

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      {/* Naver Blog Top Banner */}
      <section className="relative pt-28 pb-8 px-4 sm:px-6 border-b border-zinc-800/80 bg-gradient-to-b from-[#011c0d] via-[#041a0e] to-[#070b09]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-300 hover:text-[#03C75A] transition bg-zinc-900/85 px-4 py-2 rounded-full border border-zinc-800"
            >
              <ArrowLeft size={14} /> {t.blogs.title}
            </Link>

            <Link
              href="/write/blog"
              className="inline-flex items-center gap-1.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-4 py-2 rounded-full transition shadow-lg shadow-[#03C75A]/20"
            >
              <Edit3 size={13} /> {t.blogs.writeBtn}
            </Link>
          </div>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#03C75A] mb-2">
              {t.blogs.badge} • @{username}
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight break-words">
              {blogTitle}
            </h1>
            {blogDesc && (
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed mt-2.5">
                {blogDesc}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Naver-Style 2-Column Workspace */}
      <main className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-8 space-y-8 lg:space-y-0">
        {/* LEFT SIDEBAR: Profile, Stats, Follow, In-Blog Search, Post Index */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-5">
          {/* Profile Card */}
          <div className="bg-zinc-900/75 backdrop-blur-2xl border border-zinc-800 rounded-3xl p-6 shadow-xl">
            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#03C75A] to-emerald-400 flex items-center justify-center text-black font-black text-2xl shadow-lg shadow-[#03C75A]/25 flex-shrink-0">
                {avatarInitial}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-black text-white truncate">{blogTitle}</h2>
                <span className="text-xs font-bold text-[#03C75A] block truncate">@{username}</span>
              </div>
            </div>

            {blogDesc && (
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">{blogDesc}</p>
            )}

            {/* Real-Time Stats Row */}
            <div className="grid grid-cols-3 gap-2 py-3 px-2 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 text-center mb-4">
              <div>
                <span className="text-base font-black text-white block">{currentPosts.length}</span>
                <span className="text-[10px] font-bold text-zinc-500">{ui.postsLabel}</span>
              </div>
              <div className="border-x border-zinc-800">
                <span className="text-base font-black text-white block">{totalViews.toLocaleString()}</span>
                <span className="text-[10px] font-bold text-zinc-500">{ui.viewsLabel}</span>
              </div>
              <div>
                <span className="text-base font-black text-[#03C75A] block">{followerCount.toLocaleString()}</span>
                <span className="text-[10px] font-bold text-zinc-500">{ui.followersLabel}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFollow}
              className={`w-full py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition ${
                followed
                  ? "bg-emerald-500/15 text-[#03C75A] border border-[#03C75A]/40"
                  : "bg-[#03C75A] hover:bg-[#02b350] text-black shadow-md shadow-[#03C75A]/20"
              }`}
            >
              {followed ? <UserCheck size={14} /> : <UserPlus size={14} />}
              {followed ? ui.following : `+ ${ui.follow}`}
            </button>
          </div>

          {/* In-Blog Search */}
          <div className="bg-zinc-900/75 border border-zinc-800 rounded-2xl p-2 flex items-center gap-2">
            <Search size={15} className="text-zinc-500 ml-2 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none py-1.5 pr-2"
            />
          </div>

          {/* Sidebar Post Directory */}
          <div className="bg-zinc-900/75 border border-zinc-800 rounded-3xl p-5 shadow-xl">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400 mb-3 flex items-center gap-1.5">
              <BookOpen size={13} className="text-[#03C75A]" />
              {ui.allPostsTitle} ({filteredPosts.length})
            </h3>
            {filteredPosts.length === 0 ? (
              <p className="text-xs text-zinc-500 py-3">{t.blogs.empty}</p>
            ) : (
              <div className="space-y-1.5">
                {filteredPosts.map((p: any) => {
                  const isActive = activePost?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPost(p.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition flex items-center justify-between gap-2 ${
                        isActive
                          ? "bg-[#03C75A]/15 text-[#03C75A] font-extrabold border-l-2 border-[#03C75A]"
                          : "text-zinc-300 hover:bg-zinc-800/70 font-medium"
                      }`}
                    >
                      <span className="truncate">{p.title}</span>
                      <span className="text-[10px] text-zinc-500 flex-shrink-0 flex items-center gap-0.5">
                        <Eye size={10} /> {p.views ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT MAIN COLUMN: Active Post Reader + Comments + All Posts Archive */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-8">
          {!activePost ? (
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-12 text-center">
              <p className="text-zinc-400 text-sm mb-4">{t.blogs.empty}</p>
              <Link
                href="/write/blog"
                className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-5 py-2.5 rounded-full transition"
              >
                <Edit3 size={14} /> {t.blogs.writeBtn}
              </Link>
            </div>
          ) : (
            <>
              {/* Active Post Reader */}
              <article className="bg-zinc-900/75 backdrop-blur-xl rounded-3xl border border-zinc-800/90 shadow-2xl overflow-hidden">
                <div className="p-6 sm:p-10">
                  <div className="flex flex-wrap items-center gap-2.5 mb-4">
                    {activePost.topic && (
                      <span className="text-[10px] font-black uppercase bg-[#03C75A]/15 text-[#03C75A] border border-[#03C75A]/25 px-3 py-1 rounded-full">
                        {localizeCategory(activePost.topic, lang)}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-xs text-zinc-400">
                      <Clock size={13} />{" "}
                      {new Date(activePost.created_at || Date.now()).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-zinc-400">
                      <Eye size={13} className="text-[#03C75A]" /> {activePost.views ?? 0}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-6">
                    {activeTitle}
                  </h2>

                  {activePost.image_url && (
                    <div className="mb-7 rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 max-h-[460px]">
                      <img
                        src={activePost.image_url}
                        alt={activeTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="text-zinc-200 text-base leading-8 whitespace-pre-wrap">
                    {activeContent}
                  </div>

                  {/* Naver-Style Post Interaction Bar */}
                  <div className="mt-8 pt-6 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleLikePost(activePost.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition ${
                          likedIds[activePost.id]
                            ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                            : "bg-zinc-950 hover:bg-zinc-800 text-zinc-200 border-zinc-700"
                        }`}
                      >
                        <Heart size={14} fill={likedIds[activePost.id] ? "currentColor" : "none"} />
                        {activePost.likes ?? 0}
                      </button>

                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-zinc-950 border border-zinc-800 text-zinc-300">
                        <MessageSquare size={14} className="text-[#03C75A]" />
                        {comments.length} {ui.commentsTitle}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 transition"
                    >
                      {copiedShare ? <Check size={14} className="text-[#03C75A]" /> : <Share2 size={14} />}
                      {copiedShare ? ui.copiedBtn : ui.shareBtn}
                    </button>
                  </div>
                </div>
              </article>

              {/* Real-Time Comments Section */}
              <section className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl">
                <h3 className="text-base font-black text-white mb-5 flex items-center gap-2">
                  <MessageSquare size={16} className="text-[#03C75A]" />
                  {ui.commentsTitle} ({comments.length})
                </h3>

                <form onSubmit={handleSubmitComment} className="space-y-3 mb-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                      placeholder={ui.commentNamePlaceholder}
                      className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#03C75A]"
                    />
                    <div className="sm:col-span-2 flex gap-2">
                      <input
                        type="text"
                        required
                        value={commentBody}
                        onChange={(e) => setCommentBody(e.target.value)}
                        placeholder={ui.commentBodyPlaceholder}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#03C75A]"
                      />
                      <button
                        type="submit"
                        disabled={commentSubmitting}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-xl transition disabled:opacity-60"
                      >
                        <Send size={13} />
                        {commentSubmitting ? ui.commentSubmitting : ui.commentSubmit}
                      </button>
                    </div>
                  </div>
                </form>

                {comments.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">{ui.noComments}</p>
                ) : (
                  <div className="space-y-3">
                    {comments.map((cm: any) => (
                      <div
                        key={cm.id}
                        className="bg-zinc-950/70 border border-zinc-800/80 rounded-2xl p-4 flex items-start gap-3"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#03C75A]/15 text-[#03C75A] flex items-center justify-center text-xs font-black flex-shrink-0">
                          {(cm.author_name || "Z").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-bold text-white">{cm.author_name}</span>
                            <span className="text-[10px] text-zinc-500">
                              {new Date(cm.created_at || Date.now()).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                            {cm.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* Naver-Style Bottom Post Directory */}
          {filteredPosts.length > 0 && (
            <section className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
                <h3 className="text-base font-black text-white">
                  {ui.allPostsTitle} ({filteredPosts.length})
                </h3>
                <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                  <Users size={13} className="text-[#03C75A]" /> @{username}
                </span>
              </div>

              <div className="divide-y divide-zinc-800/70">
                {filteredPosts.map((post: any) => {
                  const isActive = activePost?.id === post.id;
                  return (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => selectPost(post.id)}
                      className={`w-full text-left py-4 px-3 rounded-xl transition flex items-center justify-between gap-4 ${
                        isActive ? "bg-[#03C75A]/10" : "hover:bg-zinc-800/40"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {post.image_url && (
                          <div className="w-16 h-12 rounded-xl overflow-hidden bg-zinc-800 flex-shrink-0">
                            <img
                              src={post.image_url}
                              alt={post.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4
                            className={`text-sm font-bold truncate ${
                              isActive ? "text-[#03C75A]" : "text-white"
                            }`}
                          >
                            {post.title}
                          </h4>
                          <div className="flex items-center gap-3 text-[11px] text-zinc-500 mt-1">
                            <span>{new Date(post.created_at || Date.now()).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1">
                              <Eye size={11} /> {post.views ?? 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart size={11} /> {post.likes ?? 0}
                            </span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        size={16}
                        className={isActive ? "text-[#03C75A] flex-shrink-0" : "text-zinc-600 flex-shrink-0"}
                      />
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
