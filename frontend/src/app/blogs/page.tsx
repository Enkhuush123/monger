"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import { DEFAULT_BLOGS } from "@/lib/fallbackData";
import { BookOpen, Search, Eye, Clock, Edit3, ArrowUpRight, User } from "lucide-react";

export default function BlogsDirectoryPage() {
  const [posts, setPosts] = useState<any[]>(DEFAULT_BLOGS);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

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

  const filtered = searchQuery.trim()
    ? posts.filter((p) => {
        const ql = searchQuery.toLowerCase();
        const uname = (p.username || p.blog?.user?.username || "").toLowerCase();
        const btitle = (p.blog_title || p.blog?.title || "").toLowerCase();
        return (
          (p.title || "").toLowerCase().includes(ql) ||
          (p.content || "").toLowerCase().includes(ql) ||
          uname.includes(ql) ||
          btitle.includes(ql)
        );
      })
    : posts;

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-6xl mx-auto pt-28 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="relative bg-zinc-900/75 backdrop-blur-2xl border border-zinc-800 rounded-3xl p-6 sm:p-10 mb-10 shadow-2xl overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#03C75A]/15 blur-3xl rounded-full pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/25 px-3.5 py-1.5 rounded-full mb-3">
                <BookOpen size={13} /> Monger Блог • Чөлөөт Нийтлэлчид
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Нийтлэл, Туршлага & Зохиогчийн Блогууд
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                Өөрийн блогийг нээж, технологи, аялал, бизнес болон амьдралын хэв маягаа хуваалцаарай.
              </p>
            </div>

            <Link
              href="/write/blog"
              className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs px-5 py-3 rounded-full transition shadow-lg shadow-[#03C75A]/25 self-start"
            >
              <Edit3 size={14} /> Блог бичих / Нээх
            </Link>
          </div>

          <div className="relative max-w-xl z-10 flex items-center bg-zinc-950/90 border border-zinc-800 rounded-2xl p-1.5">
            <Search size={17} className="text-zinc-400 mx-3 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Блогийн гарчиг, зохиогч эсвэл сэдвээр шүүх..."
              className="w-full bg-transparent text-white text-xs sm:text-sm focus:outline-none py-2 pr-3"
            />
          </div>
        </div>

        {/* Blogs Grid */}
        {loading ? (
          <div className="text-center py-16 text-zinc-500 text-sm animate-pulse">
            Блог нийтлэлүүдийг ачааллаж байна...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-500 text-sm">
            Тохирох блог нийтлэл олдсонгүй.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((post: any) => {
              const username = post.username || post.blog?.user?.username || "bat_tech";
              const blogTitle = post.blog_title || post.blog?.title || "Monger Blog";
              return (
                <Link key={post.id} href={`/blog/${username}`} className="group block h-full">
                  <article className="bg-zinc-900/65 backdrop-blur-xl h-full p-6 rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 shadow-xl">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#03C75A] bg-[#03C75A]/10 px-3 py-1 rounded-full border border-[#03C75A]/20">
                          <User size={12} /> @{username} • {blogTitle}
                        </span>
                        <ArrowUpRight size={15} className="text-zinc-500 group-hover:text-[#03C75A] transition" />
                      </div>
                      <h3 className="text-lg font-black text-white mb-2 group-hover:text-[#03C75A] transition line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-zinc-400 text-xs line-clamp-3 leading-relaxed mb-5">
                        {post.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-zinc-500 pt-3 border-t border-zinc-800/60">
                      <span className="flex items-center gap-1.5">
                        <Eye size={13} /> {post.views || 420}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} /> {new Date(post.created_at || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
