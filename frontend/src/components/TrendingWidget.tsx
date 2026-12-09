import { getApiUrl } from "@/lib/api";
import { DEFAULT_TRENDS } from "@/lib/fallbackData";
import TrendingWidgetClient from "@/components/TrendingWidgetClient";

export default async function TrendingWidget() {
  let trends = [];
  try {
    const res = await fetch(getApiUrl("/api/v1/articles/trending"), { cache: "no-store" });
    if (res.ok) {
      trends = await res.json();
    }
  } catch (e) {
    console.warn("Тренд fallback mode:", e);
  }

  if (!trends || trends.length === 0) {
    trends = DEFAULT_TRENDS;
  }

  return <TrendingWidgetClient trends={trends} />;
}
