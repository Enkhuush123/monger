"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import {
  DollarSign,
  Eye,
  MousePointer,
  ShieldCheck,
  Phone,
  TrendingUp,
  Sparkles,
  Bot,
  CheckCircle,
  Crown,
} from "lucide-react";

export default function AdminRevenuePage() {
  const [stats, setStats] = useState<any>({
    total_revenue_mnt: 0,
    active_ads_count: 0,
    total_impressions: 0,
    total_clicks: 0,
    recent_ads: [],
  });
  const [subStats, setSubStats] = useState<any>({
    total_subscription_revenue_mnt: 0,
    active_subscriptions_count: 0,
    pending_count: 0,
    orders: [],
  });
  const [loading, setLoading] = useState(true);
  const [aiPublishing, setAiPublishing] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiSchedule, setAiSchedule] = useState<any>(null);

  const loadAllStats = async () => {
    try {
      const [adsRes, subsRes, aiRes] = await Promise.allSettled([
        fetch(getApiUrl("/api/v1/ads/admin/stats")),
        fetch(getApiUrl("/api/v1/subscriptions/orders")),
        fetch(getApiUrl("/api/v1/articles/ai-schedule-status")),
      ]);

      if (adsRes.status === "fulfilled" && adsRes.value.ok) {
        const adsData = await adsRes.value.json();
        setStats(adsData);
      }
      if (subsRes.status === "fulfilled" && subsRes.value.ok) {
        const subsData = await subsRes.value.json();
        setSubStats(subsData);
      }
      if (aiRes.status === "fulfilled" && aiRes.value.ok) {
        const aiData = await aiRes.value.json();
        setAiSchedule(aiData);
      }
    } catch (err) {
      console.error("Stats fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllStats();
  }, []);

  const handleTriggerAiNews = async () => {
    setAiPublishing(true);
    setAiMessage("");
    try {
      const res = await fetch(getApiUrl("/api/v1/articles/ai-auto-publish?count_per_topic=3"), {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setAiMessage(`Амжилттай: ${data.newly_published} шинэ мэдээ зурагтайгаар татаж нийтлэлээ!`);
        await loadAllStats();
        setTimeout(() => setAiMessage(""), 5000);
      }
    } catch (e: any) {
      setAiMessage("Алдаа гарлаа: " + e.message);
    } finally {
      setAiPublishing(false);
    }
  };

  const handleActivateOrder = async (orderId: number) => {
    try {
      const res = await fetch(getApiUrl(`/api/v1/subscriptions/orders/${orderId}/confirm`), {
        method: "POST",
      });
      if (res.ok) {
        await loadAllStats();
      }
    } catch (err) {
      console.error("Activate error:", err);
    }
  };

  const combinedRevenue =
    (stats?.total_revenue_mnt || 0) + (subStats?.total_subscription_revenue_mnt || 0);

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-6xl mx-auto pt-28 pb-20 px-4 sm:px-6">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#03C75A] text-xs font-bold bg-[#03C75A]/10 px-3 py-1 rounded-full border border-[#03C75A]/20 mb-2">
              <Sparkles size={13} />
              Founder Financial Portal
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Орлого & Бизнес Хяналтын Самбар
            </h1>
            <p className="text-zinc-400 text-xs mt-1">
              Monger Ads + SmartPlace Pro захиалгын нэгдсэн орлого болон хэмжүүрүүд
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleTriggerAiNews}
              disabled={aiPublishing}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-emerald-400 font-extrabold text-xs rounded-xl border border-zinc-700 transition"
            >
              <Bot size={15} />
              {aiPublishing ? "AI Мэдээ татаж байна..." : "🤖 AI Мэдээ Татах"}
            </button>

            <a
              href="/ads/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-extrabold text-xs rounded-xl transition shadow-lg shadow-[#03C75A]/20"
            >
              + Шинэ зар үүсгэх
            </a>
          </div>
        </div>

        {aiMessage && (
          <div className="mb-6 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-2xl flex items-center gap-2">
            <CheckCircle size={15} />
            {aiMessage}
          </div>
        )}

        {aiSchedule && (
          <div className="mb-6 p-4 bg-zinc-900/75 border border-zinc-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-300 font-bold">
              <Bot size={16} className="text-[#03C75A]" />
              <span>AI Автомат Мэдээ: {aiSchedule.interval_days} хоног тутам зурагтай шинэ мэдээ нэмнэ</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-zinc-400">
              <span>
                Зурагтай мэдээ:{" "}
                <strong className="text-white">
                  {aiSchedule.articles_with_images} / {aiSchedule.total_articles}
                </strong>
              </span>
              {aiSchedule.next_scheduled_at && (
                <span>
                  Дараагийн шинэчлэл:{" "}
                  <strong className="text-[#03C75A]">
                    {new Date(aiSchedule.next_scheduled_at).toLocaleDateString()}
                  </strong>
                </span>
              )}
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-24 text-zinc-500 font-medium">Уншиж байна...</div>
        ) : (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-zinc-900/70 backdrop-blur-xl p-6 rounded-3xl border border-zinc-800/80 shadow-xl flex items-center gap-4">
                <div className="w-14 h-14 bg-[#03C75A]/10 text-[#03C75A] border border-[#03C75A]/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <DollarSign size={26} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-zinc-500 block uppercase tracking-wider">
                    Нийт Нэгдсэн Орлого
                  </span>
                  <span className="text-2xl font-black text-white">
                    {combinedRevenue.toLocaleString()} ₮
                  </span>
                </div>
              </div>

              <div className="bg-zinc-900/70 backdrop-blur-xl p-6 rounded-3xl border border-zinc-800/80 shadow-xl flex items-center gap-4">
                <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Crown size={26} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-zinc-500 block uppercase tracking-wider">
                    SmartPlace Pro Захиалга
                  </span>
                  <span className="text-2xl font-black text-white">
                    {subStats.active_subscriptions_count || 0}
                  </span>
                </div>
              </div>

              <div className="bg-zinc-900/70 backdrop-blur-xl p-6 rounded-3xl border border-zinc-800/80 shadow-xl flex items-center gap-4">
                <div className="w-14 h-14 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <ShieldCheck size={26} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-zinc-500 block uppercase tracking-wider">
                    Идэвхтэй Зарууд
                  </span>
                  <span className="text-2xl font-black text-white">
                    {stats.active_ads_count || 0}
                  </span>
                </div>
              </div>

              <div className="bg-zinc-900/70 backdrop-blur-xl p-6 rounded-3xl border border-zinc-800/80 shadow-xl flex items-center gap-4">
                <div className="w-14 h-14 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Eye size={26} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-zinc-500 block uppercase tracking-wider">
                    Үзэлт / Даралт
                  </span>
                  <span className="text-xl font-black text-white flex items-center gap-2">
                    {(stats.total_impressions || 0).toLocaleString()}
                    <span className="text-xs text-amber-400 flex items-center gap-0.5">
                      <MousePointer size={12} /> {stats.total_clicks || 0}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* SmartPlace Pro Orders Table */}
            <div className="bg-zinc-900/70 backdrop-blur-xl rounded-3xl border border-zinc-800/80 p-6 overflow-hidden shadow-2xl">
              <h3 className="font-extrabold text-white text-base mb-4 flex items-center gap-2">
                <Crown size={18} className="text-[#03C75A]" /> SmartPlace Pro Захиалгууд
              </h3>

              {!subStats.orders || subStats.orders.length === 0 ? (
                <p className="text-xs text-zinc-500 py-8 text-center">
                  Одоогоор SmartPlace багцын захиалга бүртгэгдээгүй байна.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-[10px] font-black text-zinc-500 uppercase tracking-wider">
                        <th className="pb-3">Байгууллага</th>
                        <th className="pb-3">Багц</th>
                        <th className="pb-3">Дүн</th>
                        <th className="pb-3">Кодын утга</th>
                        <th className="pb-3">Утас</th>
                        <th className="pb-3">Төлөв</th>
                        <th className="pb-3">Үйлдэл</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {subStats.orders.map((ord: any) => (
                        <tr key={ord.id} className="hover:bg-zinc-800/40 transition">
                          <td className="py-4 font-bold text-white">{ord.business_name}</td>
                          <td className="py-4 uppercase font-mono text-[#03C75A]">{ord.plan}</td>
                          <td className="py-4 font-black text-white">
                            {Number(ord.amount_mnt || 0).toLocaleString()} ₮
                          </td>
                          <td className="py-4 font-mono text-zinc-400">{ord.payment_ref || "-"}</td>
                          <td className="py-4 font-mono text-zinc-400">{ord.contact_phone}</td>
                          <td className="py-4">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                ord.status === "active"
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                  : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                              }`}
                            >
                              {ord.status === "active" ? "Идэвхтэй" : "Хүлээгдэж буй"}
                            </span>
                          </td>
                          <td className="py-4">
                            {ord.status !== "active" && (
                              <button
                                onClick={() => handleActivateOrder(ord.id)}
                                className="px-3 py-1.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-[11px] rounded-lg transition"
                              >
                                Идэвхжүүлэх
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Ads Table */}
            <div className="bg-zinc-900/70 backdrop-blur-xl rounded-3xl border border-zinc-800/80 p-6 overflow-hidden shadow-2xl">
              <h3 className="font-extrabold text-white text-base mb-4 flex items-center gap-2">
                <TrendingUp size={18} className="text-[#03C75A]" /> Сүүлийн Зарын Захиалгууд
              </h3>

              {!stats.recent_ads || stats.recent_ads.length === 0 ? (
                <p className="text-xs text-zinc-500 py-8 text-center">Одоогоор захиалга бүртгэгдээгүй байна.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-[10px] font-black text-zinc-500 uppercase tracking-wider">
                        <th className="pb-3">Зарын Гарчиг</th>
                        <th className="pb-3">Төрөл</th>
                        <th className="pb-3">Төлсөн дүн</th>
                        <th className="pb-3">Хугацаа</th>
                        <th className="pb-3">Үзэлт / Даралт</th>
                        <th className="pb-3">Төлөв</th>
                        <th className="pb-3">Утас</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {stats.recent_ads.map((ad: any) => (
                        <tr key={ad.id} className="hover:bg-zinc-800/40 transition">
                          <td className="py-4 font-bold text-white max-w-xs truncate">{ad.title}</td>
                          <td className="py-4 font-mono text-zinc-400 capitalize">{ad.ad_type}</td>
                          <td className="py-4 font-black text-[#03C75A]">
                            {ad.price_paid.toLocaleString()} ₮
                          </td>
                          <td className="py-4 text-zinc-400">{ad.days} хоног</td>
                          <td className="py-4 text-zinc-400">
                            👁️ {ad.impressions || 0} / 👆 {ad.clicks || 0}
                          </td>
                          <td className="py-4">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                ad.status === "active"
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                  : "bg-zinc-800 text-zinc-400"
                              }`}
                            >
                              {ad.status === "active" ? "Идэвхтэй" : "Хүлээгдэж буй"}
                            </span>
                          </td>
                          <td className="py-4 text-zinc-400 flex items-center gap-1 font-mono">
                            {ad.contact_phone ? (
                              <>
                                <Phone size={12} className="text-zinc-500" />
                                {ad.contact_phone}
                              </>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
