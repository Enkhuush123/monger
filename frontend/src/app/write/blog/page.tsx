"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import ImageUpload from "@/components/ImageUpload";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { Lang } from "@/lib/i18n";
import { Sparkles, Edit3, CheckCircle, ArrowUpRight, Lock, UserPlus, LogIn, Settings } from "lucide-react";

const BLOG_WRITE_COPY: Record<Lang, {
  loading: string;
  guestTitle: string;
  guestSub: string;
  loginBtn: string;
  registerBtn: string;
  createBadge: string;
  createTitle: string;
  createSub: string;
  blogNameLabel: string;
  blogNamePlaceholder: string;
  blogDescLabel: string;
  blogDescPlaceholder: string;
  createBtn: string;
  creatingBtn: string;
  createdSuccess: string;
  writerBadge: string;
  viewBlogBtn: string;
  editBlogBtn: string;
  saveBlogBtn: string;
  cancelBtn: string;
  blogUpdated: string;
  newPostHeading: string;
  postTitleLabel: string;
  postTitlePlaceholder: string;
  postImageLabel: string;
  postContentLabel: string;
  postContentPlaceholder: string;
  publishBtn: string;
  publishingBtn: string;
  errCreateBlog: string;
  errUpdateBlog: string;
  errCreatePost: string;
}> = {
  mn: {
    loading: "Уншиж байна...",
    guestTitle: "Блог нээхийн тулд нэвтэрнэ үү",
    guestSub: "Та өөрийн нэрээр бүртгүүлж эсвэл нэвтэрсний дараа блогоо үүсгээд чөлөөтэй нийтлэл бичих боломжтой.",
    loginBtn: "Нэвтрэх",
    registerBtn: "Шинээр бүртгүүлэх",
    createBadge: "Миний орон зай",
    createTitle: "Блогоо нээх",
    createSub: "Танд одоогоор хувийн блог байхгүй байна. Нэр болон товч тайлбараа оруулаад эхлүүлээрэй.",
    blogNameLabel: "Блогийн нэр *",
    blogNamePlaceholder: "Жишээ: Аяллын ба хотын тэмдэглэл",
    blogDescLabel: "Товч тайлбар",
    blogDescPlaceholder: "Жишээ: Улаанбаатар хот, кофе, технологийн сонин хачин...",
    createBtn: "Блог үүсгэх",
    creatingBtn: "Үүсгэж байна...",
    createdSuccess: "Таны блог амжилттай нээгдлээ! Одоо эхний нийтлэлээ бичээрэй.",
    writerBadge: "Нийтлэлч",
    viewBlogBtn: "Блогоо үзэх",
    editBlogBtn: "Блогийн мэдээлэл засах",
    saveBlogBtn: "Хадгалах",
    cancelBtn: "Болих",
    blogUpdated: "Блогийн мэдээлэл шинэчлэгдлээ.",
    newPostHeading: "Шинэ нийтлэл бичих",
    postTitleLabel: "Нийтлэлийн гарчиг *",
    postTitlePlaceholder: "Жишээ: Улаанбаатарын шилдэг 5 кофе шоп",
    postImageLabel: "Нийтлэлийн зураг (заавал биш)",
    postContentLabel: "Нийтлэлийн агуулга *",
    postContentPlaceholder: "Агуулгаа энд бичнэ үү...",
    publishBtn: "Нийтлэх",
    publishingBtn: "Нийтэлж байна...",
    errCreateBlog: "Блог нээхэд алдаа гарлаа.",
    errUpdateBlog: "Блогийн мэдээлэл шинэчлэхэд алдаа гарлаа.",
    errCreatePost: "Нийтлэл оруулахад алдаа гарлаа.",
  },
  ko: {
    loading: "불러오는 중...",
    guestTitle: "블로그를 개설하려면 로그인하세요",
    guestSub: "로그인하거나 새 계정을 만들면 나만의 블로그를 개설하고 글을 작성할 수 있습니다.",
    loginBtn: "로그인",
    registerBtn: "회원가입",
    createBadge: "크리에이터 스튜디오",
    createTitle: "내 블로그 시작하기",
    createSub: "아직 블로그가 없습니다. 블로그 이름과 소개를 입력해 시작해 보세요.",
    blogNameLabel: "블로그 이름 *",
    blogNamePlaceholder: "예: 울란바토르 카페와 여행 기록",
    blogDescLabel: "한 줄 소개",
    blogDescPlaceholder: "예: 몽골 일상, 맛집, 스타트업 이야기를 공유합니다",
    createBtn: "블로그 만들기",
    creatingBtn: "생성 중...",
    createdSuccess: "블로그가 개설되었습니다! 첫 번째 글을 작성해 보세요.",
    writerBadge: "작성자",
    viewBlogBtn: "내 블로그 보기",
    editBlogBtn: "블로그 정보 수정",
    saveBlogBtn: "저장",
    cancelBtn: "취소",
    blogUpdated: "블로그 정보가 수정되었습니다.",
    newPostHeading: "새 글 쓰기",
    postTitleLabel: "제목 *",
    postTitlePlaceholder: "예: 울란바토르 조용한 작업 카페 추천",
    postImageLabel: "게시글 이미지 (선택)",
    postContentLabel: "본문 내용 *",
    postContentPlaceholder: "내용을 자유롭게 작성하세요...",
    publishBtn: "게시하기",
    publishingBtn: "게시 중...",
    errCreateBlog: "블로그 개설에 실패했습니다.",
    errUpdateBlog: "블로그 수정에 실패했습니다.",
    errCreatePost: "글 게시에 실패했습니다.",
  },
  en: {
    loading: "Loading...",
    guestTitle: "Sign in to open your blog",
    guestSub: "Log in or create an account to launch your own blog and start publishing stories.",
    loginBtn: "Sign In",
    registerBtn: "Create Account",
    createBadge: "Creator Space",
    createTitle: "Launch Your Blog",
    createSub: "You do not have a blog yet. Add a title and short description to get started.",
    blogNameLabel: "Blog Title *",
    blogNamePlaceholder: "e.g. Notes from Ulaanbaatar",
    blogDescLabel: "Short Description",
    blogDescPlaceholder: "e.g. Stories on city life, coffee, and travel...",
    createBtn: "Create Blog",
    creatingBtn: "Creating...",
    createdSuccess: "Your blog is ready! Write your first story below.",
    writerBadge: "Author",
    viewBlogBtn: "View My Blog",
    editBlogBtn: "Edit Blog Details",
    saveBlogBtn: "Save Changes",
    cancelBtn: "Cancel",
    blogUpdated: "Blog details updated.",
    newPostHeading: "Write a New Post",
    postTitleLabel: "Post Title *",
    postTitlePlaceholder: "e.g. Five quiet spots for coffee in downtown UB",
    postImageLabel: "Post Image (optional)",
    postContentLabel: "Content *",
    postContentPlaceholder: "Write your story here...",
    publishBtn: "Publish Post",
    publishingBtn: "Publishing...",
    errCreateBlog: "Could not create blog.",
    errUpdateBlog: "Could not update blog details.",
    errCreatePost: "Could not publish post.",
  },
  ja: {
    loading: "読み込み中...",
    guestTitle: "ブログを始めるにはログインしてください",
    guestSub: "ログインまたは新規登録すると、自分のブログを開設して記事を投稿できます。",
    loginBtn: "ログイン",
    registerBtn: "新規登録",
    createBadge: "クリエイター空間",
    createTitle: "ブログを開設する",
    createSub: "まだブログがありません。タイトルと簡単な紹介を入力して始めましょう。",
    blogNameLabel: "ブログ名 *",
    blogNamePlaceholder: "例: ウランバートル街歩きノート",
    blogDescLabel: "紹介文",
    blogDescPlaceholder: "例: カフェ巡り、旅の記録、スタートアップ話題など",
    createBtn: "ブログを作成",
    creatingBtn: "作成中...",
    createdSuccess: "ブログが開設されました！最初の記事を書いてみましょう。",
    writerBadge: "著者",
    viewBlogBtn: "ブログを見る",
    editBlogBtn: "ブログ情報を編集",
    saveBlogBtn: "保存",
    cancelBtn: "キャンセル",
    blogUpdated: "ブログ情報を更新しました。",
    newPostHeading: "新しい記事を書く",
    postTitleLabel: "記事タイトル *",
    postTitlePlaceholder: "例: ウランバートルのおすすめカフェ5選",
    postImageLabel: "記事の画像（任意）",
    postContentLabel: "本文 *",
    postContentPlaceholder: "ここに記事を書いてください...",
    publishBtn: "公開する",
    publishingBtn: "公開中...",
    errCreateBlog: "ブログの作成に失敗しました。",
    errUpdateBlog: "ブログ情報の更新に失敗しました。",
    errCreatePost: "記事の公開に失敗しました。",
  },
};

export default function WriteBlog() {
  const router = useRouter();
  const { lang } = useLanguage();
  const c = BLOG_WRITE_COPY[lang];

  const [authState, setAuthState] = useState<"loading" | "guest" | "ready">("loading");
  const [hasBlog, setHasBlog] = useState(false);

  const [blogTitle, setBlogTitle] = useState("");
  const [blogDesc, setBlogDesc] = useState("");
  const [editingBlog, setEditingBlog] = useState(false);

  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postImageUrl, setPostImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setAuthState("guest");
      return;
    }

    fetch(getApiUrl("/api/v1/users/me"), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) {
          localStorage.removeItem("token");
          throw new Error("Unauthorized");
        }
        return res.json();
      })
      .then((userData) => {
        setUsername(userData.username);
        return fetch(getApiUrl(`/api/v1/blogs/${encodeURIComponent(userData.username)}`))
          .then(async (blogRes) => {
            if (blogRes.ok) {
              const blogData = await blogRes.json();
              setBlogTitle(blogData.title || "");
              setBlogDesc(blogData.description || "");
              setHasBlog(true);
            } else {
              setHasBlog(false);
            }
            setAuthState("ready");
          });
      })
      .catch(() => {
        setAuthState("guest");
      });
  }, []);

  const handleCreateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    if (!blogTitle.trim()) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setAuthState("guest");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/blogs"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: blogTitle.trim(),
          description: blogDesc.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.detail || c.errCreateBlog);
      }

      const created = await res.json();
      setBlogTitle(created.title || blogTitle.trim());
      setBlogDesc(created.description || blogDesc.trim());
      setHasBlog(true);
      setStatusMsg(c.createdSuccess);
    } catch (err: any) {
      setError(err.message || c.errCreateBlog);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    if (!blogTitle.trim()) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setAuthState("guest");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/blogs"), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: blogTitle.trim(),
          description: blogDesc.trim(),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.detail || c.errUpdateBlog);
      }

      const updated = await res.json();
      setBlogTitle(updated.title || blogTitle.trim());
      setBlogDesc(updated.description || blogDesc.trim());
      setEditingBlog(false);
      setStatusMsg(c.blogUpdated);
    } catch (err: any) {
      setError(err.message || c.errUpdateBlog);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    if (!postTitle.trim() || !postContent.trim()) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setAuthState("guest");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/blogs/posts"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: postTitle.trim(),
          content: postContent.trim(),
          image_url: postImageUrl || null,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.detail || c.errCreatePost);
      }

      router.push(`/blog/${encodeURIComponent(username)}`);
    } catch (err: any) {
      setError(err.message || c.errCreatePost);
    } finally {
      setSubmitting(false);
    }
  };

  if (authState === "loading") {
    return (
      <div className="min-h-screen bg-[#070b09] text-zinc-400">
        <Header />
        <div className="pt-36 text-center text-sm font-medium">{c.loading}</div>
      </div>
    );
  }

  if (authState === "guest") {
    return (
      <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
        <Header />
        <main className="max-w-lg mx-auto pt-32 pb-20 px-4">
          <div className="bg-zinc-900/75 backdrop-blur-2xl p-8 rounded-3xl border border-zinc-800 shadow-2xl text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#03C75A]/15 border border-[#03C75A]/30 text-[#03C75A] flex items-center justify-center">
              <Lock size={26} />
            </div>
            <h1 className="text-2xl font-black text-white mb-2">{c.guestTitle}</h1>
            <p className="text-sm text-zinc-400 leading-relaxed mb-7">{c.guestSub}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/login?next=/write/blog"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-xl transition shadow-lg shadow-[#03C75A]/20"
              >
                <LogIn size={15} /> {c.loginBtn}
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-bold text-xs rounded-xl border border-zinc-700 transition"
              >
                <UserPlus size={15} /> {c.registerBtn}
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-3xl mx-auto pt-28 pb-20 px-4 space-y-6">
        {!hasBlog ? (
          <div className="bg-zinc-900/75 backdrop-blur-2xl p-8 rounded-3xl border border-zinc-800 shadow-2xl">
            <div className="inline-flex items-center gap-1.5 bg-[#03C75A]/10 text-[#03C75A] text-xs font-bold px-3 py-1 rounded-full border border-[#03C75A]/20 mb-3">
              <Sparkles size={13} />
              {c.createBadge}
            </div>
            <h1 className="text-3xl font-black mb-2 text-white">{c.createTitle}</h1>
            <p className="text-zinc-400 text-xs sm:text-sm mb-8 leading-relaxed">{c.createSub}</p>

            <form onSubmit={handleCreateBlog} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5">{c.blogNameLabel}</label>
                <input
                  required
                  type="text"
                  value={blogTitle}
                  onChange={(e) => setBlogTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A] transition"
                  placeholder={c.blogNamePlaceholder}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5">{c.blogDescLabel}</label>
                <input
                  type="text"
                  value={blogDesc}
                  onChange={(e) => setBlogDesc(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A] transition"
                  placeholder={c.blogDescPlaceholder}
                />
              </div>
              {error && (
                <div className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-sm rounded-xl transition shadow-lg shadow-[#03C75A]/25 disabled:opacity-60"
              >
                {submitting ? c.creatingBtn : c.createBtn}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Blog Header / Settings Summary */}
            <div className="bg-zinc-900/75 backdrop-blur-2xl p-6 rounded-3xl border border-zinc-800 shadow-xl">
              {statusMsg && (
                <div className="mb-4 flex items-center gap-2 text-xs font-bold text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/25 rounded-xl px-4 py-2.5">
                  <CheckCircle size={15} /> {statusMsg}
                </div>
              )}

              {editingBlog ? (
                <form onSubmit={handleUpdateBlog} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">{c.blogNameLabel}</label>
                    <input
                      required
                      type="text"
                      value={blogTitle}
                      onChange={(e) => setBlogTitle(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">{c.blogDescLabel}</label>
                    <input
                      type="text"
                      value={blogDesc}
                      onChange={(e) => setBlogDesc(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A]"
                    />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-xl transition disabled:opacity-60"
                    >
                      {c.saveBlogBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingBlog(false)}
                      className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs rounded-xl transition"
                    >
                      {c.cancelBtn}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#03C75A] block mb-1">@{username}</span>
                    <h2 className="text-xl font-black text-white truncate">{blogTitle}</h2>
                    {blogDesc && <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{blogDesc}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingBlog(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold border border-zinc-700 transition"
                    >
                      <Settings size={13} /> {c.editBlogBtn}
                    </button>
                    <Link
                      href={`/blog/${encodeURIComponent(username)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#03C75A]/15 hover:bg-[#03C75A]/25 text-[#03C75A] text-xs font-extrabold border border-[#03C75A]/30 transition"
                    >
                      {c.viewBlogBtn} <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* New Post Form */}
            <div className="bg-zinc-900/75 backdrop-blur-2xl p-8 rounded-3xl border border-zinc-800 shadow-2xl">
              <div className="inline-flex items-center gap-1.5 bg-[#03C75A]/10 text-[#03C75A] text-xs font-bold px-3 py-1 rounded-full border border-[#03C75A]/20 mb-3">
                <Edit3 size={13} />
                {c.writerBadge}
              </div>
              <h1 className="text-3xl font-black mb-6 text-white">{c.newPostHeading}</h1>
              <form onSubmit={handleCreatePost} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5">{c.postTitleLabel}</label>
                  <input
                    required
                    type="text"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A] transition"
                    placeholder={c.postTitlePlaceholder}
                  />
                </div>
                <div>
                  <ImageUpload
                    initialUrl={postImageUrl}
                    onUploadSuccess={(url) => setPostImageUrl(url)}
                    label={c.postImageLabel}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5">{c.postContentLabel}</label>
                  <textarea
                    required
                    rows={8}
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A] transition leading-relaxed"
                    placeholder={c.postContentPlaceholder}
                  />
                </div>
                {error && (
                  <div className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-sm rounded-xl transition shadow-lg shadow-[#03C75A]/25 disabled:opacity-60"
                >
                  {submitting ? c.publishingBtn : `${c.publishBtn} →`}
                </button>
              </form>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
