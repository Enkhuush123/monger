import NewsCatalogClient from "@/components/NewsCatalogClient";
import { getApiUrl } from "@/lib/api";
import { DEFAULT_ARTICLES, DEFAULT_PRIMARY_AD } from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  let articles: any[] = [];
  let sidebarAd: any = null;
  let isFallback = false;

  try {
    const res = await fetch(getApiUrl("/api/v1/articles?limit=30"), {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        articles = data;
      }
    }
  } catch (e) {
    console.warn("News server fetch fallback:", e);
  }

  if (!articles || articles.length === 0) {
    isFallback = true;
    articles = DEFAULT_ARTICLES;
  }

  try {
    const adRes = await fetch(getApiUrl("/api/v1/ads/active?ad_type=sidebar"), {
      cache: "no-store",
    });
    if (adRes.ok) {
      const ads = await adRes.json();
      if (Array.isArray(ads) && ads.length > 0) {
        sidebarAd = ads[0];
      }
    }
  } catch {}

  if (!sidebarAd) {
    sidebarAd = DEFAULT_PRIMARY_AD;
  }

  return (
    <NewsCatalogClient
      initialArticles={articles}
      initialSidebarAd={sidebarAd}
      isFallback={isFallback}
    />
  );
}
