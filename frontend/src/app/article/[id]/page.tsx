import ArticleDetailClient from "@/components/ArticleDetailClient";
import { getApiUrl } from "@/lib/api";
import { DEFAULT_ARTICLES } from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

export default async function ArticleDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  let article: any = null;
  let allArticles: any[] = [];
  let isFallback = false;

  try {
    const res = await fetch(getApiUrl(`/api/v1/articles/${id}`), {
      cache: "no-store",
    });
    if (res.ok) {
      article = await res.json();
    } else {
      isFallback = true;
    }
  } catch (e) {
    isFallback = true;
    console.warn("Article fallback mode:", e);
  }

  try {
    const listRes = await fetch(getApiUrl("/api/v1/articles?limit=6"), {
      cache: "no-store",
    });
    if (listRes.ok) allArticles = await listRes.json();
  } catch {}

  if (!article) {
    isFallback = true;
    article =
      DEFAULT_ARTICLES.find((a) => a.id === Number(id)) || DEFAULT_ARTICLES[0];
  }
  if (!allArticles || allArticles.length === 0) {
    allArticles = DEFAULT_ARTICLES;
  }

  const relatedArticles = allArticles
    .filter((a: any) => Number(a.id) !== Number(article.id))
    .slice(0, 3);

  return (
    <ArticleDetailClient
      article={article}
      relatedArticles={relatedArticles}
      articleId={id}
      isFallback={isFallback}
    />
  );
}
