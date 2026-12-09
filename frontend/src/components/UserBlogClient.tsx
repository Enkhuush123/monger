"use client";

import Header from "@/components/Header";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategory } from "@/lib/i18n";
import { Eye, Clock, User, Sparkles } from "lucide-react";

interface UserBlogClientProps {
  username: string;
  blog: any;
  posts: any[];
}

export default function UserBlogClient({
  username,
  blog,
  posts,
}: UserBlogClientProps) {
  const { lang, t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      {/* Blog Cover in Dark Obsidian */}
      <section className="relative h-[280px] bg-gradient-to-b from-[#011a0c] via-[#042813] to-[#070b09] flex flex-col items-center justify-center pt-16 text-center px-4 overflow-hidden border-b border-zinc-800">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[200px] bg-[#03c75a]/15 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-zinc-950/80 border border-zinc-800 text-[#03C75A] text-xs font-bold px-3 py-1 rounded-full mb-3">
            <Sparkles size={12} /> {t.blogs.badge}
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white mb-2 tracking-tight">
            {blog.title}
          </h1>
          <p className="text-zinc-400 text-sm max-w-xl mx-auto">{blog.description}</p>
        </div>

        <div className="absolute bottom-[-20px] bg-zinc-900 border border-zinc-700 text-[#03C75A] font-extrabold text-xs px-5 py-2 rounded-full shadow-2xl flex items-center gap-2">
          <User size={14} />
          @{username}
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-4xl mx-auto py-16 px-4 sm:px-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-xl font-black text-white">
              {t.nav.blogs} ({posts.length})
            </h2>
          </div>

          {posts.length === 0 ? (
            <div className="bg-zinc-900/50 backdrop-blur-xl p-12 text-center rounded-3xl border border-zinc-800">
              <p className="text-zinc-500 text-sm">{t.blogs.empty}</p>
            </div>
          ) : (
            posts.map((post: any) => (
              <article
                key={post.id}
                className="bg-zinc-900/60 backdrop-blur-xl rounded-3xl border border-zinc-800/80 hover:border-[#03C75A]/50 transition-all duration-300 shadow-xl overflow-hidden"
              >
                {post.image_url && (
                  <div className="h-52 w-full bg-zinc-800 overflow-hidden">
                    <img
                      src={post.image_url}
                      alt={post.title}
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
                      <Eye size={12} /> {post.views || 480}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-white mb-3 hover:text-[#03C75A] transition">
                    {post.title}
                  </h3>
                  <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                    {post.content}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
