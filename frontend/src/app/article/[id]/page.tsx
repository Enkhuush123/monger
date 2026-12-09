import Link from 'next/link';
import Header from '@/components/Header';
import { getApiUrl } from '@/lib/api';
import { DEFAULT_ARTICLES } from '@/lib/fallbackData';
import { Clock, Eye, User, ArrowLeft, Sparkles, ArrowUpRight } from 'lucide-react';

export default async function ArticleDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = resolvedParams.id;
  
  let article: any = null;
  let allArticles: any[] = [];

  try {
    const res = await fetch(getApiUrl(`/api/v1/articles/${id}`), { cache: 'no-store' });
    if (res.ok) article = await res.json();
  } catch (e) {
    console.warn("Article fallback mode:", e);
  }

  try {
    const listRes = await fetch(getApiUrl(`/api/v1/articles/?limit=6`), { cache: 'no-store' });
    if (listRes.ok) allArticles = await listRes.json();
  } catch {}

  if (!article) {
    article = DEFAULT_ARTICLES.find(a => a.id === Number(id)) || DEFAULT_ARTICLES[0];
  }
  if (!allArticles || allArticles.length === 0) {
    allArticles = DEFAULT_ARTICLES;
  }

  const relatedArticles = allArticles.filter((a: any) => Number(a.id) !== Number(article.id)).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-4xl mx-auto pt-32 pb-24 px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 mb-6">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-[#03C75A] transition bg-zinc-900/80 px-4 py-2 rounded-full border border-zinc-800"
          >
            <ArrowLeft size={14} /> Мэдээний хэсэг рүү буцах
          </Link>
          <Link
            href="/"
            className="text-xs font-bold text-zinc-500 hover:text-white transition"
          >
            Нүүр хуудас
          </Link>
        </div>

        <article className="bg-zinc-900/75 backdrop-blur-xl rounded-3xl border border-zinc-800/80 shadow-2xl relative overflow-hidden mb-12">
          {article.image_url && (
            <div className="relative h-64 sm:h-96 w-full bg-zinc-950 overflow-hidden">
              <img
                src={article.image_url}
                alt={article.title}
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
                  {article.category?.name || "Шуурхай мэдээ"}
                </span>
                <span className="text-xs text-zinc-400 font-medium flex items-center gap-1">
                  <Sparkles size={12} className="text-[#03C75A]" /> ~{article.read_minutes || 3} мин уншина
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-white mb-5 leading-tight tracking-tight">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 pt-2">
                <span className="flex items-center gap-1.5 text-zinc-300 font-medium">
                  <User size={14} className="text-[#03C75A]" /> {article.author?.username || "Monger AI Сэтгүүлч"}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Clock size={14} /> {new Date(article.created_at || Date.now()).toLocaleDateString()}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Eye size={14} /> {article.views || 1200} үзсэн
                </span>
              </div>
            </header>
            
            <div className="prose prose-invert max-w-none text-zinc-300 leading-relaxed text-base sm:text-lg whitespace-pre-wrap font-normal relative z-10">
              {article.content}
            </div>
          </div>
        </article>

        {/* Related News */}
        {relatedArticles.length > 0 && (
          <div>
            <h3 className="text-xl font-black text-white mb-5">Холбоотой бусад мэдээ</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedArticles.map((rel: any) => (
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
                          {rel.category?.name || "Мэдээ"}
                        </span>
                        <h4 className="font-bold text-sm text-white group-hover:text-[#03C75A] transition line-clamp-2">
                          {rel.title}
                        </h4>
                      </div>
                    </div>
                    <div className="px-4 pb-3 flex items-center justify-between text-[11px] text-zinc-500">
                      <span>{rel.views || 0} үзсэн</span>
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
