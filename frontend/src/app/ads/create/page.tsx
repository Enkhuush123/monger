"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { Lang } from "@/lib/i18n";
import ImageUpload from "@/components/ImageUpload";
import { Megaphone, CheckCircle, ShieldCheck, Sparkles, ArrowRight, QrCode, ChevronLeft } from "lucide-react";

const AD_TYPES = [
  {
    id: "home_banner",
    title: "Нүүр хуудасны Тэргүүн Баннер",
    price: 15000,
    desc: "Monger-ийн бүх зочдод хамгийн түрүүнд харагдах өндөр үр дүнтэй онцлох байршил.",
    badge: "Хамгийн их хандалттай"
  },
  {
    id: "search_top",
    title: "Хайлтын Ивээн Тэтгэсэн Илэрц",
    price: 10000,
    desc: "Хэрэглэгчид тодорхой түлхүүр үгээр хайхад хамгийн дээр байрших зорилтот зар.",
    badge: "Өндөр хувиргалттай"
  },
  {
    id: "sidebar",
    title: "Баруун баганын Онцлох Зар",
    price: 7000,
    desc: "Цаг агаар, трэнд хайлтын хажууд байрших байнгын харагдацтай баннер.",
    badge: "Хэмнэлттэй"
  }
];

const AD_TYPES_BY_LANG: Record<Lang, { id: string; title: string; price: number; desc: string; badge: string }[]> = {
  mn: AD_TYPES,
  ko: [
    { id: "home_banner", title: "홈 화면 메인 상단 배너", price: 15000, desc: "Monger 방문자 모두에게 가장 먼저 노출되는 고효율 메인 배너 위치입니다.", badge: "최다 노출" },
    { id: "search_top", title: "검색 키워드 스폰서 상단 노출", price: 10000, desc: "사용자가 관련 키워드를 검색할 때 최상단에 노출되는 타겟형 광고입니다.", badge: "높은 전환율" },
    { id: "sidebar", title: "오른쪽 사이드바 추천 광고", price: 7000, desc: "날씨 및 인기 검색어 옆에 상시 노출되는 합리적인 가격의 배너입니다.", badge: "가성비" },
  ],
  en: [
    { id: "home_banner", title: "Homepage Hero Sponsor Banner", price: 15000, desc: "High-visibility spotlight banner seen first by every visitor on Monger.", badge: "Most Viewed" },
    { id: "search_top", title: "Sponsored Search Top Result", price: 10000, desc: "Targeted ad pinned above organic search results for your chosen keyword.", badge: "High Conversion" },
    { id: "sidebar", title: "Sidebar Featured Slot", price: 7000, desc: "Always-on banner placed next to live weather and trending keywords.", badge: "Best Value" },
  ],
  ja: [
    { id: "home_banner", title: "トップページ メインバナー", price: 15000, desc: "Monger訪問者全員の目に入る高効果スポットライトバナー枠。", badge: "最多閲覧" },
    { id: "search_top", title: "検索結果 スポンサー最上位枠", price: 10000, desc: "指定キーワードの検索結果トップに表示されるターゲット広告。", badge: "高コンバージョン" },
    { id: "sidebar", title: "サイドバー 注目バナー", price: 7000, desc: "天気・急上昇ワードの横に常時表示されるお得な広告枠。", badge: "コスパ抜群" },
  ],
};

const ADS_CREATE_TEXT: Record<Lang, {
  heroTitle: string;
  heroSub: string;
  step1: string;
  perDay: string;
  step2: string;
  adTitleLabel: string;
  adDescLabel: string;
  urlLabel: string;
  imageLabel: string;
  keywordLabel: string;
  phoneLabel: string;
  durationLabel: string;
  dayUnit: string;
  totalLabel: string;
  preparing: string;
  payBtn: string;
}> = {
  mn: {
    heroTitle: "Бизнесээ Олон Нийтэд Хүргэх",
    heroSub: "QPay-ээр хэдхэн хоромд төлбөрөө хийж, Monger-ийн өдөр тутмын идэвхтэй уншигчдад бүтээгдэхүүн, үйлчилгээгээ танилцуул.",
    step1: "1. Зар байршуулах төрлөө сонгоно уу",
    perDay: "/өдөр",
    step2: "2. Зарын мэдээллээ оруулна уу",
    adTitleLabel: "Зарын гарчиг *",
    adDescLabel: "Богино тайлбар",
    urlLabel: "Очих веб линк эсвэл Фэйсбүүк хуудас *",
    imageLabel: "Баннер сурталчилгааны зураг (Утас эсвэл Компьютерээс)",
    keywordLabel: "Зорилтот хайлтын түлхүүр үг (Түлхүүр үгээр хайхад гарч ирнэ)",
    phoneLabel: "Холбоо барих утасны дугаар",
    durationLabel: "Байрших хугацаа (Хоногоор)",
    dayUnit: "хоног",
    totalLabel: "Нийт төлөх дүн:",
    preparing: "Бэлтгэж байна...",
    payBtn: "QPay-ээр Төлөх & Идэвхжүүлэх",
  },
  ko: {
    heroTitle: "수천 명의 사용자에게 비즈니스 홍보하기",
    heroSub: "QPay로 간편하게 결제하고 Monger의 일일 활성 독자 및 여행객에게 브랜드와 매장을 소개하세요.",
    step1: "1. 광고 노출 위치 선택",
    perDay: "/일",
    step2: "2. 광고 세부 정보 입력",
    adTitleLabel: "광고 제목 *",
    adDescLabel: "짧은 설명",
    urlLabel: "연결 웹사이트 또는 SNS 링크 *",
    imageLabel: "배너 이미지 (휴대폰/PC 업로드)",
    keywordLabel: "타겟 검색 키워드 (검색 시 상단 노출)",
    phoneLabel: "연락처 전화번호",
    durationLabel: "노출 기간 (일수)",
    dayUnit: "일",
    totalLabel: "총 결제 금액:",
    preparing: "처리 중...",
    payBtn: "QPay 결제 및 즉시 활성화",
  },
  en: {
    heroTitle: "Reach Thousands Across Mongolia",
    heroSub: "Pay in seconds via QPay and showcase your business to Monger's daily readers and international travelers.",
    step1: "1. Choose Ad Placement",
    perDay: "/day",
    step2: "2. Campaign Details",
    adTitleLabel: "Ad Headline *",
    adDescLabel: "Short Description",
    urlLabel: "Destination Website or Social Link *",
    imageLabel: "Banner Image (Upload from Phone or PC)",
    keywordLabel: "Target Search Keyword (Appears at top of matching searches)",
    phoneLabel: "Contact Phone Number",
    durationLabel: "Campaign Duration (Days)",
    dayUnit: "days",
    totalLabel: "Total Due:",
    preparing: "Preparing...",
    payBtn: "Pay with QPay & Activate",
  },
  ja: {
    heroTitle: "モンゴルのユーザーへビジネスを発信",
    heroSub: "QPayで数秒決済し、Mongerのアクティブ読者や観光客へ貴社の商品・サービスを届けましょう。",
    step1: "1. 広告掲載枠を選択",
    perDay: "/日",
    step2: "2. 広告内容を入力",
    adTitleLabel: "広告タイトル *",
    adDescLabel: "簡単な説明",
    urlLabel: "リンク先URL・SNSページ *",
    imageLabel: "バナー画像（スマホ・PCからアップロード）",
    keywordLabel: "ターゲット検索キーワード",
    phoneLabel: "連絡先電話番号",
    durationLabel: "掲載期間（日数）",
    dayUnit: "日",
    totalLabel: "お支払い合計:",
    preparing: "準備中...",
    payBtn: "QPayで支払って有効化",
  },
};

export default function CreateAdPage() {
  const { lang } = useLanguage();
  const ac = ADS_CREATE_TEXT[lang];
  const adTypes = AD_TYPES_BY_LANG[lang];
  const [selectedType, setSelectedType] = useState("home_banner");
  const [days, setDays] = useState(3);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [targetKeyword, setTargetKeyword] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const [loading, setLoading] = useState(false);
  const [invoice, setInvoice] = useState<any>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const currentRate = AD_TYPES.find(t => t.id === selectedType)?.price || 15000;
  const totalPrice = currentRate * days;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetUrl) {
      alert("Зарын гарчиг болон очих линкийг заавал бөглөнө үү!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(getApiUrl("/api/v1/ads/create"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          image_url: imageUrl || "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80",
          target_url: targetUrl,
          ad_type: selectedType,
          target_keyword: targetKeyword || null,
          days: Number(days),
          contact_phone: contactPhone
        })
      });

      if (!res.ok) throw new Error("Алдаа гарлаа");
      const data = await res.json();
      setInvoice(data);
    } catch (err: any) {
      alert("Зар үүсгэхэд алдаа гарлаа: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!invoice?.ad?.id) return;
    setLoading(true);
    try {
      const res = await fetch(getApiUrl(`/api/v1/ads/${invoice.ad.id}/pay-confirm`), {
        method: "POST"
      });
      if (res.ok) {
        setIsSuccess(true);
      } else {
        alert("Төлбөр шалгахад алдаа гарлаа.");
      }
    } catch (e: any) {
      alert("Сүлжээний алдаа: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-4xl mx-auto pt-28 pb-20 px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-[#03C75A]/10 border border-[#03C75A]/20 text-[#03C75A] font-extrabold text-xs px-4 py-1.5 rounded-full mb-3 shadow-inner">
            <Sparkles size={14} /> Monger Ads Self-Serve Platform
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
            {ac.heroTitle}
          </h1>
          <p className="text-zinc-400 text-sm max-w-xl mx-auto leading-relaxed">
            {ac.heroSub}
          </p>
        </div>

        {isSuccess ? (
          <div className="bg-zinc-900/80 backdrop-blur-2xl p-10 rounded-3xl border border-[#03C75A]/30 text-center max-w-lg mx-auto shadow-2xl">
            <div className="w-16 h-16 bg-[#03C75A]/20 text-[#03C75A] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#03C75A]/40">
              <CheckCircle size={36} />
            </div>
            <h2 className="text-2xl font-black text-white mb-2">Төлбөр Амжилттай Баталгаажлаа!</h2>
            <p className="text-zinc-400 text-xs mb-6 leading-relaxed">
              Таны зар <strong>"{invoice?.ad?.title}"</strong> системд идэвхжсэн бөгөөд одоо шууд Monger-ийн уншигчдад харагдаж байна.
            </p>
            <div className="space-y-3">
              <Link
                href="/"
                className="block w-full py-3 bg-[#03C75A] hover:bg-[#02b350] text-black font-extrabold rounded-xl transition shadow-lg shadow-[#03C75A]/25 text-xs"
              >
                Нүүр хуудас руу очиж харах
              </Link>
              <button
                onClick={() => {
                  setInvoice(null);
                  setIsSuccess(false);
                  setTitle("");
                }}
                className="block w-full py-3 bg-zinc-800 text-zinc-300 font-bold rounded-xl hover:bg-zinc-700 transition text-xs"
              >
                Дахин шинэ зар үүсгэх
              </button>
            </div>
          </div>
        ) : invoice ? (
          /* QPay Payment Screen in Frosted Glass */
          <div className="bg-zinc-900/80 backdrop-blur-2xl p-8 rounded-3xl border border-zinc-800 max-w-lg mx-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
              <div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Нэхэмжлэх</span>
                <h3 className="font-bold text-sm text-zinc-200">{invoice.invoice.invoice_id}</h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Нийт дүн</span>
                <h3 className="font-black text-2xl text-[#03C75A]">
                  {invoice.invoice.amount.toLocaleString()} ₮
                </h3>
              </div>
            </div>

            <div className="bg-zinc-950/80 p-6 rounded-2xl border border-zinc-800 text-center mb-6">
              <div className="w-48 h-48 bg-white p-3 rounded-2xl mx-auto shadow-inner flex flex-col items-center justify-center mb-3">
                <QrCode size={130} className="text-zinc-900" />
                <span className="text-[10px] font-bold text-zinc-600 mt-1">QPay QR код уншуулах</span>
              </div>
              <p className="text-xs text-zinc-400">
                Та дурын банкны аппликейшнээр дээрх QR кодыг уншуулан төлбөрөө хийнэ үү.
              </p>
            </div>

            {/* Bank Logos */}
            <div className="mb-6">
              <span className="text-xs font-bold text-zinc-400 block mb-2">Дэмжигдэх банкууд:</span>
              <div className="grid grid-cols-5 gap-2 text-center text-xs">
                {invoice.invoice.banks.map((b: any) => (
                  <div key={b.code} className="p-2 bg-zinc-950 rounded-xl border border-zinc-800">
                    <span className="text-xl block">{b.logo}</span>
                    <span className="truncate block font-semibold text-[10px] text-zinc-300 mt-1">{b.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleConfirmPayment}
              disabled={loading}
              className="w-full py-4 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-sm rounded-2xl transition shadow-lg shadow-[#03C75A]/25 flex items-center justify-center gap-2"
            >
              <ShieldCheck size={18} />
              {loading ? "Шалгаж байна..." : "Төлбөр төлөгдсөн, Шалгах"}
            </button>
            <p className="text-[11px] text-center text-zinc-500 mt-3">
              Төлбөр төлмөгц таны зар автоматаар шууд идэвхжинэ.
            </p>
          </div>
        ) : (
          /* Ad Creation Form */
          <form onSubmit={handleSubmit} className="bg-zinc-900/70 backdrop-blur-2xl p-6 sm:p-8 rounded-3xl border border-zinc-800/80 space-y-8 shadow-2xl">
            {/* Step 1: Select Type */}
            <div>
              <label className="block text-sm font-black text-white mb-3">
                {ac.step1}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {adTypes.map((adType) => (
                  <div
                    key={adType.id}
                    onClick={() => setSelectedType(adType.id)}
                    className={`cursor-pointer p-5 rounded-2xl border transition-all ${
                      selectedType === adType.id
                        ? "border-[#03C75A] bg-[#03C75A]/10 shadow-lg shadow-[#03C75A]/10 scale-102"
                        : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700 text-[#03C75A]">
                        {adType.badge}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-sm mb-1">{adType.title}</h4>
                    <p className="text-xs text-zinc-400 mb-4 leading-relaxed">{adType.desc}</p>
                    <div className="text-[#03C75A] font-black text-lg">
                      {adType.price.toLocaleString()} ₮ <span className="text-xs font-normal text-zinc-500">{ac.perDay}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 2: Details */}
            <div className="space-y-4">
              <label className="block text-sm font-black text-white">
                {ac.step2}
              </label>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">
                  {ac.adTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Жишээ: Шинэ оффисын тавилга 20% хямдарлаа"
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">
                  {ac.adDescLabel}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Жишээ: Чанартай, баталгаат тавилгыг үйлдвэрийн үнээр нийлүүлж байна."
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">
                  {ac.urlLabel}
                </label>
                <input
                  type="url"
                  required
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://facebook.com/mybusiness"
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A] transition"
                />
              </div>

              <div>
                <ImageUpload
                  initialUrl={imageUrl}
                  onUploadSuccess={(url) => setImageUrl(url)}
                  label={ac.imageLabel}
                />
              </div>

              {selectedType === "search_top" && (
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1">
                    {ac.keywordLabel}
                  </label>
                  <input
                    type="text"
                    value={targetKeyword}
                    onChange={(e) => setTargetKeyword(e.target.value)}
                    placeholder="Жишээ: сургалт, машин, тавилга, байр"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A] transition"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1">
                    {ac.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="9911..."
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A] transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1">
                    {ac.durationLabel}
                  </label>
                  <select
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A] transition"
                  >
                    <option value={1}>1 {ac.dayUnit}</option>
                    <option value={3}>3 {ac.dayUnit}</option>
                    <option value={7}>7 {ac.dayUnit}</option>
                    <option value={14}>14 {ac.dayUnit}</option>
                    <option value={30}>30 {ac.dayUnit}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Price Summary & Submit */}
            <div className="pt-6 border-t border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-zinc-500 font-bold block">{ac.totalLabel}</span>
                <span className="text-3xl font-black text-[#03C75A]">
                  {totalPrice.toLocaleString()} ₮
                </span>
                <span className="text-[11px] text-zinc-500 block">
                  ({currentRate.toLocaleString()} ₮ × {days} {ac.dayUnit})
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-8 py-4 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-sm rounded-2xl transition shadow-lg shadow-[#03C75A]/25 flex items-center justify-center gap-2"
              >
                {loading ? ac.preparing : ac.payBtn}
                <ArrowRight size={18} />
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
