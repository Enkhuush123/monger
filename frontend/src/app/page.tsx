import HomeClient from "@/components/HomeClient";
import { getApiUrl } from "@/lib/api";
import {
  DEFAULT_ARTICLES,
  DEFAULT_PLACES,
  DEFAULT_BLOGS,
  DEFAULT_PRIMARY_AD,
  DEFAULT_TRENDS,
} from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

export default async function Home(props: { searchParams: Promise<{ q?: string }> }) {
  const searchParams = await props.searchParams;
  const q = searchParams?.q || "";

  // 1. Fetch Articles (max 6 on homepage unless searching)
  const newsPath = q
    ? `/api/v1/articles/search?q=${encodeURIComponent(q)}`
    : `/api/v1/articles?limit=6`;

  let articles: any[] = [];
  let articlesFallback = false;
  try {
    const res = await fetch(getApiUrl(newsPath), { cache: "no-store" });
    if (res.ok) articles = await res.json();
  } catch (e) {
    console.warn("Articles fallback mode:", e);
  }
  if (!articles || articles.length === 0) {
    articlesFallback = true;
    articles = q
      ? DEFAULT_ARTICLES.filter(
          (a) =>
            a.title.toLowerCase().includes(q.toLowerCase()) ||
            a.content.toLowerCase().includes(q.toLowerCase())
        )
      : DEFAULT_ARTICLES.slice(0, 6);
  }
  if (!q && Array.isArray(articles)) {
    articles = articles.slice(0, 6);
  }

  // 2. Fetch Blogs
  let allBlogs: any[] = [];
  try {
    const res = await fetch(getApiUrl("/api/v1/blogs/all/posts"), { cache: "no-store" });
    if (res.ok) allBlogs = await res.json();
  } catch (e) {
    console.warn("Blogs fallback mode:", e);
  }
  if (!allBlogs || allBlogs.length === 0) {
    allBlogs = DEFAULT_BLOGS;
  }

  // 3. Fetch Active Ads (Home Banner, Search Top, Sidebar)
  let homeAds: any[] = [];
  let searchTopAds: any[] = [];
  let sidebarAds: any[] = [];
  try {
    const res = await fetch(getApiUrl("/api/v1/ads/active?ad_type=home_banner"), {
      cache: "no-store",
    });
    if (res.ok) homeAds = await res.json();
  } catch {}
  if (q) {
    try {
      const sRes = await fetch(
        getApiUrl(`/api/v1/ads/active?ad_type=search_top&keyword=${encodeURIComponent(q)}`),
        { cache: "no-store" }
      );
      if (sRes.ok) searchTopAds = await sRes.json();
    } catch {}
  }
  try {
    const sbRes = await fetch(getApiUrl("/api/v1/ads/active?ad_type=sidebar"), {
      cache: "no-store",
    });
    if (sbRes.ok) sidebarAds = await sbRes.json();
  } catch {}
  if (!homeAds || homeAds.length === 0) {
    homeAds = [DEFAULT_PRIMARY_AD];
  }

  // 4. Fetch Top Places
  let featuredPlaces: any[] = [];
  try {
    const res = await fetch(getApiUrl("/api/v1/places?limit=4"), { cache: "no-store" });
    if (res.ok) featuredPlaces = await res.json();
  } catch {}
  if (!featuredPlaces || featuredPlaces.length === 0) {
    featuredPlaces = DEFAULT_PLACES.slice(0, 4);
  }

  // 5. Fetch Trends
  let trends: any[] = [];
  try {
    const res = await fetch(getApiUrl("/api/v1/articles/trending"), { cache: "no-store" });
    if (res.ok) trends = await res.json();
  } catch {}
  if (!trends || trends.length === 0) {
    trends = DEFAULT_TRENDS;
  }

  return (
    <HomeClient
      q={q}
      articles={articles}
      isFallback={articlesFallback}
      allBlogs={allBlogs}
      primaryAd={homeAds.length > 0 ? homeAds[0] : null}
      searchTopAd={searchTopAds.length > 0 ? searchTopAds[0] : null}
      sidebarAd={sidebarAds.length > 0 ? sidebarAds[0] : null}
      featuredPlaces={featuredPlaces}
      trends={trends}
    />
  );
}
