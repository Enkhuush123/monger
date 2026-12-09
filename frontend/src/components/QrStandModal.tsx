"use client";

import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useLanguage } from "@/context/LanguageContext";
import { X, Printer, Copy, Check, QrCode, ShieldCheck, Sparkles } from "lucide-react";

interface QrStandModalProps {
  isOpen: boolean;
  onClose: () => void;
  place: {
    id: number;
    name: string;
    name_en?: string;
    address?: string;
    is_verified?: boolean;
  };
}

export default function QrStandModal({ isOpen, onClose, place }: QrStandModalProps) {
  const { lang } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [menuUrl, setMenuUrl] = useState(`https://monger.mn/places/${place.id}/menu`);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMenuUrl(`${window.location.origin}/places/${place.id}/menu`);
    }
  }, [place.id]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(menuUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    const printWin = window.open("", "_blank", "width=600,height=800");
    if (!printWin) {
      window.print();
      return;
    }
    const svgEl = document.getElementById(`monger-qr-svg-${place.id}`);
    const svgHtml = svgEl ? svgEl.outerHTML : "";
    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${place.name} - Monger QR Stand</title>
          <style>
            * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
            body { margin: 0; padding: 32px; background: #fff; color: #09090b; display: flex; justify-content: center; }
            .tent {
              width: 360px;
              border: 3px solid #03C75A;
              border-radius: 28px;
              padding: 32px 24px;
              text-align: center;
              background: linear-gradient(180deg, #070b09 0%, #0d1612 100%);
              color: #ffffff;
            }
            .brand { font-size: 12px; font-weight: 900; letter-spacing: 2px; color: #03C75A; text-transform: uppercase; margin-bottom: 10px; }
            .title { font-size: 22px; font-weight: 900; margin: 0 0 6px; }
            .sub { font-size: 12px; color: #a1a1aa; margin: 0 0 20px; }
            .qr-box { background: #ffffff; padding: 18px; border-radius: 20px; display: inline-block; margin-bottom: 18px; }
            .langs { font-size: 13px; font-weight: 800; margin-bottom: 10px; }
            .cta { font-size: 13px; color: #e4e4e7; font-weight: 700; margin-bottom: 12px; }
            .url { font-size: 10px; color: #71717a; font-family: monospace; word-break: break-all; }
          </style>
        </head>
        <body>
          <div class="tent">
            <div class="brand">MONGER SMARTPLACE • QR MENU</div>
            <h1 class="title">${place.name}</h1>
            <p class="sub">${place.name_en || ""}</p>
            <div class="qr-box">${svgHtml}</div>
            <div class="langs">🇲🇳 Монгол &nbsp; 🇰🇷 한국어 &nbsp; 🇬🇧 EN &nbsp; 🇯🇵 日本語</div>
            <div class="cta">Утсаараа уншуулж 4 хэлээр цэс & үнэлгээ харна уу<br/>Scan to view 4-language Menu & Reviews</div>
            <div class="url">${menuUrl}</div>
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
          aria-label="Хаах"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-2 text-[#03C75A] text-xs font-black uppercase tracking-wider mb-4">
          <QrCode size={15} />
          Ширээний QR Тавиур (Table Tent)
        </div>

        {/* Printable Card Preview */}
        <div className="bg-gradient-to-b from-[#070b09] via-[#0b1811] to-[#070b09] border-2 border-[#03C75A]/60 rounded-3xl p-6 text-center shadow-[0_0_50px_rgba(3,199,90,0.15)] mb-5">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black tracking-widest uppercase text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/30 px-3 py-1 rounded-full mb-3">
            <Sparkles size={11} />
            MONGER SMARTPLACE
          </div>

          <h3 className="text-xl font-black text-white leading-tight mb-1">
            {place.name}
          </h3>
          {place.name_en && (
            <p className="text-xs text-zinc-400 mb-4">{place.name_en}</p>
          )}

          <div className="inline-block bg-white p-4 rounded-2xl shadow-xl mb-4">
            <QRCodeSVG
              id={`monger-qr-svg-${place.id}`}
              value={menuUrl}
              size={180}
              level="H"
              includeMargin={false}
            />
          </div>

          <div className="text-xs font-bold text-white mb-1.5">
            🇲🇳 Монгол • 🇰🇷 한국어 • 🇬🇧 EN • 🇯🇵 日本語
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Утсаараа уншуулж 4 хэлээр цэс, үнэ болон бодит сэтгэгдлийг хараарай
          </p>

          {place.is_verified && (
            <div className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-blue-400">
              <ShieldCheck size={12} /> Баталгаажсан газар
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs py-3 rounded-xl transition shadow-lg shadow-[#03C75A]/20"
          >
            <Printer size={15} />
            {lang === "ko" ? "인쇄 / PDF" : lang === "en" ? "Print / PDF" : lang === "ja" ? "印刷 / PDF" : "Хэвлэх / PDF"}
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-bold text-xs py-3 rounded-xl border border-zinc-700 transition"
          >
            {copied ? <Check size={15} className="text-[#03C75A]" /> : <Copy size={15} />}
            {copied
              ? lang === "ko" ? "복사됨!" : lang === "en" ? "Copied!" : lang === "ja" ? "コピー完了" : "Хуулагдлаа!"
              : lang === "ko" ? "링크 복사" : lang === "en" ? "Copy Link" : lang === "ja" ? "リンクコピー" : "Линк хуулах"}
          </button>
        </div>
      </div>
    </div>
  );
}
