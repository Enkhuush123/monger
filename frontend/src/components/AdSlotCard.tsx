"use client";

import Link from "next/link";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { ExternalLink, Megaphone } from "lucide-react";

interface AdSlotCardProps {
  ad: {
    id?: number;
    title: string;
    description?: string;
    image_url?: string;
    target_url: string;
    ad_type?: string;
  };
  variant?: "banner" | "search_top" | "sidebar";
}

export default function AdSlotCard({ ad, variant = "banner" }: AdSlotCardProps) {
  const { t } = useLanguage();
  const adT = t.ads;

  const handleTrackClick = () => {
    if (!ad?.id || ad.id <= 0) return;
    fetch(getApiUrl(`/api/v1/ads/${ad.id}/click`), { method: "POST" }).catch(() => {});
  };

  const isExternal = ad.target_url?.startsWith("http");

  if (variant === "sidebar") {
    return (
      <div className="bg-gradient-to-br from-zinc-900 via-zinc-900/95 to-emerald-950/30 border border-emerald-500/30 rounded-3xl p-5 shadow-xl overflow-hidden group hover:border-[#03C75A]/60 transition">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[10px] font-black uppercase tracking-wider bg-[#03C75A] text-black px-2.5 py-0.5 rounded-full">
            {adT.sponsoredBadge}
          </span>
          <Megaphone size={14} className="text-[#03C75A]" />
        </div>
        {ad.image_url && (
          <div className="w-full h-36 rounded-2xl overflow-hidden bg-zinc-800 border border-zinc-700/60 mb-3.5">
            <img
              src={ad.image_url}
              alt={ad.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
          </div>
        )}
        <h4 className="font-black text-sm text-white mb-1.5 group-hover:text-[#03C75A] transition line-clamp-2">
          {ad.title}
        </h4>
        {ad.description && (
          <p className="text-xs text-zinc-400 line-clamp-2 mb-4 leading-relaxed">
            {ad.description}
          </p>
        )}
        {isExternal ? (
          <a
            href={ad.target_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleTrackClick}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs py-2.5 px-4 rounded-xl transition shadow-md shadow-[#03C75A]/20"
          >
            {adT.shortDetailsBtn} <ExternalLink size={13} />
          </a>
        ) : (
          <Link
            href={ad.target_url || "/pricing"}
            onClick={handleTrackClick}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs py-2.5 px-4 rounded-xl transition shadow-md shadow-[#03C75A]/20"
          >
            {adT.shortDetailsBtn} <ExternalLink size={13} />
          </Link>
        )}
      </div>
    );
  }

  if (variant === "search_top") {
    return (
      <div className="bg-gradient-to-r from-amber-950/30 via-zinc-900 to-zinc-900 border border-amber-400/35 rounded-2xl p-4 sm:p-5 mb-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 group hover:border-amber-400/70 transition">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          {ad.image_url && (
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-800 flex-shrink-0 border border-zinc-700/60">
              <img src={ad.image_url} alt={ad.title} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black uppercase bg-amber-400 text-black px-2 py-0.5 rounded-full">
                {adT.searchBadge}
              </span>
            </div>
            <h4 className="font-black text-sm sm:text-base text-white truncate group-hover:text-amber-300 transition">
              {ad.title}
            </h4>
            {ad.description && (
              <p className="text-xs text-zinc-400 line-clamp-1">{ad.description}</p>
            )}
          </div>
        </div>
        {isExternal ? (
          <a
            href={ad.target_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleTrackClick}
            className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-black font-black text-xs px-4 py-2.5 rounded-xl flex-shrink-0 transition"
          >
            {adT.viewBtn} <ExternalLink size={13} />
          </a>
        ) : (
          <Link
            href={ad.target_url || "/places"}
            onClick={handleTrackClick}
            className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-black font-black text-xs px-4 py-2.5 rounded-xl flex-shrink-0 transition"
          >
            {adT.viewBtn} <ExternalLink size={13} />
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="relative bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-emerald-950/30 border border-emerald-500/30 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden group hover:border-[#03C75A]/60 transition-all duration-300">
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#03C75A]/15 blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="text-[10px] font-black uppercase tracking-wider bg-[#03C75A] text-black px-2.5 py-0.5 rounded-full shadow-sm">
              {adT.sponsoredBadge}
            </span>
            <span className="text-xs text-zinc-400 font-medium">{adT.officialLabel}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white mb-2 group-hover:text-[#03C75A] transition">
            {ad.title}
          </h3>
          {ad.description && (
            <p className="text-xs sm:text-sm text-zinc-400 line-clamp-2 mb-5 leading-relaxed">
              {ad.description}
            </p>
          )}
          {isExternal ? (
            <a
              href={ad.target_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleTrackClick}
              className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black text-xs font-black px-5 py-2.5 rounded-xl transition shadow-lg shadow-[#03C75A]/25"
            >
              {adT.detailsBtn} <ExternalLink size={14} />
            </a>
          ) : (
            <Link
              href={ad.target_url || "/pricing"}
              onClick={handleTrackClick}
              className="inline-flex items-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black text-xs font-black px-5 py-2.5 rounded-xl transition shadow-lg shadow-[#03C75A]/25"
            >
              {adT.detailsBtn} <ExternalLink size={14} />
            </Link>
          )}
        </div>

        {ad.image_url && (
          <div className="w-full md:w-60 h-40 rounded-2xl overflow-hidden shadow-inner flex-shrink-0 bg-zinc-800 border border-zinc-700/60">
            <img
              src={ad.image_url}
              alt={ad.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
          </div>
        )}
      </div>
    </div>
  );
}
