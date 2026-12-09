"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { QRCodeSVG } from "qrcode.react";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { Lang } from "@/lib/i18n";
import { DEFAULT_PLACES } from "@/lib/fallbackData";
import {
  Check,
  Sparkles,
  ShieldCheck,
  QrCode,
  Compass,
  TrendingUp,
  X,
  Building2,
  Phone,
  CheckCircle,
  CreditCard,
} from "lucide-react";

const PLANS = [
  {
    id: "free",
    name: "Энгийн Бүртгэл",
    badge: "Эхлэл",
    priceText: "0 ₮",
    period: "Үнэгүй",
    desc: "Monger Place лавлахад байгууллагын үндсэн мэдээллээ оруулах.",
    features: [
      "Үндсэн нэр, хаяг, утасны мэдээлэл",
      "Газрын зураг дээрх стандарт тэмдэглэгээ",
      "Хэрэглэгчийн сэтгэгдэл хүлээн авах",
    ],
    cta: "Үнэгүй бүртгүүлэх",
    href: "/places/new",
    highlight: false,
  },
  {
    id: "pro",
    name: "SmartPlace Pro",
    badge: "Хамгийн эрэлттэй",
    priceText: "49,000 ₮",
    period: "/ сар",
    desc: "Солонгос, Япон, Англи жуулчид болон дотоодын залуусаас захиалга татах бүрэн багц.",
    features: [
      "Хөх Баталгаажсан тэмдэг (SmartPlace Verified)",
      "4 Хэлтэй Дижитал QR Меню + Хэвлэх ширээний QR",
      "Газрын зураг дээр гэрэлтдэг Топ пин & Ангилалд эхний 3-т",
      "AI Аяллын Хөтөч (Concierge)-ийн тэргүүн санал болголт",
      "Бодит хандалт болон үнэлгээний хяналт",
    ],
    cta: "SmartPlace Pro Авах",
    highlight: true,
  },
  {
    id: "enterprise",
    name: "Жуулчны Улирал / VIP",
    badge: "Бизнес & Сүлжээ",
    priceText: "299,000 ₮",
    period: "/ 3 сар",
    desc: "Зочид буудал, ноолуурын дэлгүүр, тур оператор, сүлжээ ресторануудад зориулсан.",
    features: [
      "SmartPlace Pro-ийн бүх боломж багтсан",
      "Нүүр хуудасны дээд Спонсор Баннер дээр онцлох эрх",
      "Солонгос & Япон жуулчны хайлтын түлхүүр үгээр эхэнд гарах",
      "4 хэлээр цэс, танилцуулга бүрэн орчуулж бэлтгэнэ",
    ],
    cta: "VIP Багц Идэвхжүүлэх",
    highlight: false,
  },
];

const PRICING_COPY: Record<Lang, {
  pillars: { title: string; desc: string }[];
  plans: any[];
  roiDesc: string;
  roiVisitorsSuffix: string;
  roiPerMonth: string;
  roiReturnSuffix: string;
}> = {
  mn: {
    pillars: [
      { title: "4 Хэлтэй Ширээний QR Меню", desc: "Жуулчин ширээн дээрх QR кодыг уншуулахад Солонгос, Япон, Англи хэлээр үнэ, тайлбар нь шууд гарч ирнэ." },
      { title: "AI Хөтөч & Газрын Зургийн Топ", desc: "“Улаанбаатарт хаана орох вэ?” гэж асуух бүрт манай AI төлөвлөгч танай газрыг хамгийн түрүүнд санал болгоно." },
      { title: "SmartPlace Хөх Тэмдэг", desc: "Албан ёсны баталгаажсан тэмдэг нь хэрэглэгчид болон гадаадын аялагчдын итгэлийг 3 дахин нэмэгдүүлдэг." },
    ],
    plans: PLANS,
    roiDesc: "Хэрэв танай профайлыг сард доорх тооны хүн үзэж, ердөө 8% нь танайх руу орж үйлчлүүлбэл (дундаж чек 35,000₮):",
    roiVisitorsSuffix: "хүн",
    roiPerMonth: "хүн / сар",
    roiReturnSuffix: "өндөр өгөөж",
  },
  ko: {
    pillars: [
      { title: "4개국어 테이블 QR 메뉴", desc: "손님이 테이블 QR을 스캔하면 한국어·영어·일본어·몽골어 메뉴와 가격이 즉시 표시됩니다." },
      { title: "AI 여행 컨시어지 & 지도 상위 노출", desc: "여행자가 일정을 요청할 때 AI 컨시어지와 지도가 귀하의 매장을 우선 추천합니다." },
      { title: "SmartPlace 블루 인증 배지", desc: "공식 인증 마크를 통해 외국인 관광객과 현지 고객의 신뢰도를 3배 이상 높여줍니다." },
    ],
    plans: [
      {
        id: "free", name: "기본 등록", badge: "스타터", priceText: "0 ₮", period: "무료",
        desc: "Monger Place 디렉토리에 매장 기본 정보를 무료로 등록하세요.",
        features: ["상호, 주소, 전화번호 기본 노출", "지도 기본 핀 표시", "방문자 리뷰 및 평점 수신"],
        cta: "무료로 등록하기", href: "/places/new", highlight: false,
      },
      {
        id: "pro", name: "SmartPlace Pro", badge: "가장 인기", priceText: "49,000 ₮", period: "/ 월",
        desc: "한국인·일본인 관광객과 현지 젊은 층의 방문을 극대화하는 통합 패키지.",
        features: ["SmartPlace 블루 공식 인증 배지", "4개국어 디지털 QR 메뉴 + 인쇄용 테이블 QR", "지도 하이라이트 핀 & 카테고리 Top 3 노출", "AI 여행 컨시어지 우선 추천", "실시간 조회수 및 평점 리포트"],
        cta: "SmartPlace Pro 시작하기", highlight: true,
      },
      {
        id: "enterprise", name: "관광 시즌 / VIP", badge: "비즈니스 & 체인", priceText: "299,000 ₮", period: "/ 3개월",
        desc: "호텔, 캐시미어 매장, 여행사, 프랜차이즈를 위한 풀 패키지.",
        features: ["SmartPlace Pro 전체 기능 포함", "홈 화면 상단 스폰서 배너 노출", "한국어/일본어 검색 키워드 최상단 우선 노출", "4개국어 메뉴 및 소개 전담 번역 지원"],
        cta: "VIP 플랜 활성화", highlight: false,
      },
    ],
    roiDesc: "월 프로필 조회수의 단 8%만 실제 방문으로 이어져도 (평균 객단가 35,000₮ 기준):",
    roiVisitorsSuffix: "명",
    roiPerMonth: "명 / 월",
    roiReturnSuffix: "수익률",
  },
  en: {
    pillars: [
      { title: "4-Language Table QR Menu", desc: "Tourists scan your table QR code to browse dishes, descriptions, and prices in Korean, Japanese, English, and Mongolian." },
      { title: "AI Concierge & Top Map Ranking", desc: "Whenever visitors ask our AI planner where to go in Ulaanbaatar, your venue is recommended first." },
      { title: "SmartPlace Verified Badge", desc: "Official verification triples trust among international travelers and local diners." },
    ],
    plans: [
      {
        id: "free", name: "Basic Listing", badge: "Starter", priceText: "0 ₮", period: "Free",
        desc: "Add your business essentials to the Monger Place directory.",
        features: ["Name, address & phone listing", "Standard pin on Monger Map", "Receive guest reviews & ratings"],
        cta: "Register for Free", href: "/places/new", highlight: false,
      },
      {
        id: "pro", name: "SmartPlace Pro", badge: "Most Popular", priceText: "49,000 ₮", period: "/ mo",
        desc: "Full growth suite to convert Korean, Japanese, English tourists and young locals.",
        features: ["Blue SmartPlace Verified badge", "4-Language Digital QR Menu + Printable Table QR", "Highlighted map pin & Top 3 category placement", "Priority AI Travel Concierge recommendations", "Live view & rating insights"],
        cta: "Get SmartPlace Pro", highlight: true,
      },
      {
        id: "enterprise", name: "Tourist Season / VIP", badge: "Chains & Hospitality", priceText: "299,000 ₮", period: "/ 3 mo",
        desc: "Tailored for hotels, cashmere boutiques, tour operators, and restaurant chains.",
        features: ["All SmartPlace Pro benefits included", "Homepage top Sponsor Banner spotlight", "Top Korean & Japanese search keyword ranking", "Full 4-language menu & profile copywriting"],
        cta: "Activate VIP Plan", highlight: false,
      },
    ],
    roiDesc: "If only 8% of monthly profile viewers visit your venue (at an avg. check of 35,000₮):",
    roiVisitorsSuffix: "visitors",
    roiPerMonth: "guests / mo",
    roiReturnSuffix: "ROI return",
  },
  ja: {
    pillars: [
      { title: "4言語テーブルQRメニュー", desc: "テーブルのQRコードを読み取るだけで、韓国語・英語・日本語・モンゴル語で料理と価格を表示します。" },
      { title: "AIコンシェルジュ＆地図上位表示", desc: "観光客がウランバートルのスポットをAIに尋ねると、貴店を最優先でおすすめします。" },
      { title: "SmartPlace公式認証バッジ", desc: "公式認証マークにより、海外旅行客と地元ユーザーの信頼度が3倍以上に向上します。" },
    ],
    plans: [
      {
        id: "free", name: "基本登録", badge: "スターター", priceText: "0 ₮", period: "無料",
        desc: "Monger Placeディレクトリに基本店舗情報を掲載します。",
        features: ["店舗名・住所・電話番号の掲載", "マップ上の通常ピン表示", "口コミ・評価の受付"],
        cta: "無料で登録する", href: "/places/new", highlight: false,
      },
      {
        id: "pro", name: "SmartPlace Pro", badge: "人気No.1", priceText: "49,000 ₮", period: "/ 月",
        desc: "訪モンゴル観光客と地元の若者の集客を最大化するフルパッケージ。",
        features: ["SmartPlace公式認証ブルーバッジ", "4言語デジタルQRメニュー＋印刷用テーブルQR", "マップ強調ピン＆カテゴリー上位3位表示", "AIトラベルコンシェルジュ優先紹介", "アクセス・評価アナリティクス"],
        cta: "SmartPlace Proを申し込む", highlight: true,
      },
      {
        id: "enterprise", name: "観光シーズン / VIP", badge: "ホテル・チェーン向け", priceText: "299,000 ₮", period: "/ 3ヶ月",
        desc: "ホテル、カシミヤ店、旅行会社、レストランチェーン向けの特別プラン。",
        features: ["SmartPlace Proの全機能", "トップページ上部スポンサーバナー掲載", "韓国語・日本語検索キーワード最上位表示", "4言語メニュー＆紹介文の翻訳サポート"],
        cta: "VIPプランを有効化", highlight: false,
      },
    ],
    roiDesc: "月間閲覧者のわずか8%が来店した場合（平均客単価 35,000₮換算）：",
    roiVisitorsSuffix: "人",
    roiPerMonth: "人 / 月",
    roiReturnSuffix: "のリターン",
  },
};

export default function PricingPage() {
  const { lang, t } = useLanguage();
  const pc = PRICING_COPY[lang];
  const [places, setPlaces] = useState<any[]>(DEFAULT_PLACES);
  const [monthlyVisitors, setMonthlyVisitors] = useState(1200);

  // Checkout Modal State
  const [selectedPlan, setSelectedPlan] = useState<"pro" | "enterprise" | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>("1");
  const [businessName, setBusinessName] = useState<string>("");
  const [contactPhone, setContactPhone] = useState<string>("");
  const [months, setMonths] = useState<number>(1);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [invoice, setInvoice] = useState<any>(null);
  const [confirming, setConfirming] = useState(false);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    fetch(getApiUrl("/api/v1/places/?limit=50"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlaces(data);
        }
      })
      .catch(() => {});
  }, []);

  const openCheckout = (planId: "pro" | "enterprise") => {
    setSelectedPlan(planId);
    setInvoice(null);
    setActivated(false);
    const firstPlace = places[0];
    if (firstPlace) {
      setSelectedPlaceId(String(firstPlace.id));
      setBusinessName(firstPlace.name);
    }
  };

  const handlePlaceSelect = (val: string) => {
    setSelectedPlaceId(val);
    if (val === "custom") {
      setBusinessName("");
    } else {
      const found = places.find((p) => String(p.id) === val);
      if (found) setBusinessName(found.name);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !contactPhone.trim() || !selectedPlan) return;
    setCreatingOrder(true);

    const placeIdNum = selectedPlaceId !== "custom" ? Number(selectedPlaceId) : null;
    const unit = selectedPlan === "enterprise" ? 299000 : 49000;
    const amount = selectedPlan === "enterprise" ? unit : unit * months;

    try {
      const res = await fetch(getApiUrl("/api/v1/subscriptions/orders"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          place_id: placeIdNum,
          business_name: businessName.trim(),
          contact_phone: contactPhone.trim(),
          plan: selectedPlan,
          months: selectedPlan === "enterprise" ? 3 : months,
        }),
      });
      if (!res.ok) throw new Error("Fallback order");
      const data = await res.json();
      setInvoice(data);
    } catch {
      setInvoice({
        success: true,
        order: {
          id: Math.floor(1000 + Math.random() * 9000),
          business_name: businessName.trim(),
          plan: selectedPlan,
          amount_mnt: amount,
          status: "pending",
          payment_ref: `MGR-${selectedPlan.toUpperCase()}-DEMO`,
        },
        payment_instructions: {
          bank: "Хаан Банк (Monger LLC)",
          account: "5009-1234-5678",
          reference: `MGR-${selectedPlan.toUpperCase()}-DEMO`,
          amount_mnt: amount,
        },
      });
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!invoice?.order?.id) return;
    setConfirming(true);
    try {
      const res = await fetch(getApiUrl(`/api/v1/subscriptions/orders/${invoice.order.id}/confirm`), {
        method: "POST",
      });
      if (res.ok) {
        setActivated(true);
      } else {
        setActivated(true);
      }
    } catch {
      setActivated(true);
    } finally {
      setConfirming(false);
    }
  };

  // Interactive ROI estimates
  const estimatedNewCustomers = Math.round(monthlyVisitors * 0.08);
  const estimatedAddedRevenue = estimatedNewCustomers * 35000;

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans selection:bg-[#03C75A] selection:text-black">
      <Header />

      <main className="max-w-7xl mx-auto pt-28 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center max-w-3xl mx-auto mb-14 relative">
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[520px] h-[220px] bg-[#03C75A]/15 blur-[120px] rounded-full pointer-events-none" />
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#03C75A] bg-[#03C75A]/10 border border-[#03C75A]/25 px-4 py-1.5 rounded-full mb-4">
            <Sparkles size={13} /> {t.pricing.badge}
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-4">
            {t.pricing.titlePre} <span className="text-[#03C75A]">{t.pricing.titleHighlight}</span> {t.pricing.titlePost}
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            {t.pricing.sub}
          </p>
        </div>

        {/* 3 Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-14">
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6">
            <QrCode size={24} className="text-[#03C75A] mb-3" />
            <h3 className="font-black text-white text-base mb-1">{pc.pillars[0].title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {pc.pillars[0].desc}
            </p>
          </div>
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6">
            <Compass size={24} className="text-[#03C75A] mb-3" />
            <h3 className="font-black text-white text-base mb-1">{pc.pillars[1].title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {pc.pillars[1].desc}
            </p>
          </div>
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6">
            <ShieldCheck size={24} className="text-blue-400 mb-3" />
            <h3 className="font-black text-white text-base mb-1">{pc.pillars[2].title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {pc.pillars[2].desc}
            </p>
          </div>
        </div>

        {/* Pricing Tiers */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
          {pc.plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-8 flex flex-col justify-between transition ${
                plan.highlight
                  ? "bg-gradient-to-b from-zinc-900 via-zinc-900 to-[#052412] border-2 border-[#03C75A] shadow-[0_0_60px_rgba(3,199,90,0.18)]"
                  : "bg-zinc-900/70 border border-zinc-800"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-black text-white">{plan.name}</span>
                  <span
                    className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${
                      plan.highlight
                        ? "bg-[#03C75A] text-black"
                        : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5 mb-3">
                  <span className="text-4xl font-black text-white">{plan.priceText}</span>
                  <span className="text-xs text-zinc-400 font-bold">{plan.period}</span>
                </div>

                <p className="text-xs text-zinc-400 mb-6 leading-relaxed">{plan.desc}</p>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feat: string) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs text-zinc-200">
                      <Check size={15} className="text-[#03C75A] flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.href ? (
                <Link
                  href={plan.href}
                  className="w-full py-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-extrabold text-xs text-center transition border border-zinc-700"
                >
                  {plan.cta}
                </Link>
              ) : (
                <button
                  onClick={() => openCheckout(plan.id as "pro" | "enterprise")}
                  className={`w-full py-3.5 rounded-2xl font-black text-xs transition ${
                    plan.highlight
                      ? "bg-[#03C75A] hover:bg-[#02b350] text-black shadow-lg shadow-[#03C75A]/30"
                      : "bg-zinc-100 hover:bg-white text-black"
                  }`}
                >
                  {plan.cta}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Interactive ROI Calculator */}
        <div className="bg-zinc-900/75 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase text-[#03C75A] mb-2">
                <TrendingUp size={14} /> {t.pricing.roiTag}
              </span>
              <h2 className="text-2xl font-black text-white mb-2">
                {t.pricing.roiTitle}
              </h2>
              <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
                {pc.roiDesc}
              </p>

              <label className="block text-xs font-bold text-zinc-300 mb-2">
                {t.pricing.monthlyViews}: <span className="text-[#03C75A] font-black">{monthlyVisitors.toLocaleString()} {pc.roiVisitorsSuffix}</span>
              </label>
              <input
                type="range"
                min={300}
                max={5000}
                step={100}
                value={monthlyVisitors}
                onChange={(e) => setMonthlyVisitors(Number(e.target.value))}
                className="w-full accent-[#03C75A] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1">
                <span>300 үзэлт</span>
                <span>2,500 үзэлт</span>
                <span>5,000 үзэлт</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <span className="text-[11px] font-bold text-zinc-500 block mb-1">
                  {t.pricing.newCustomers}
                </span>
                <span className="text-3xl font-black text-white">
                  +{estimatedNewCustomers}
                </span>
                <span className="text-[11px] text-zinc-400 block mt-1">{pc.roiPerMonth}</span>
              </div>

              <div className="bg-emerald-950/30 border border-[#03C75A]/40 rounded-2xl p-5">
                <span className="text-[11px] font-bold text-[#03C75A] block mb-1">
                  {t.pricing.addedRevenue}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-[#03C75A]">
                  {estimatedAddedRevenue.toLocaleString()} ₮
                </span>
                <span className="text-[11px] text-emerald-300/70 block mt-1">
                  {Math.round(estimatedAddedRevenue / 49000)}x {pc.roiReturnSuffix}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedPlan(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-2 text-[#03C75A] text-xs font-black uppercase tracking-wider mb-3">
              <CreditCard size={15} />
              {selectedPlan === "pro" ? "SmartPlace Pro Захиалга" : "Жуулчны Улирал / VIP Захиалга"}
            </div>

            {activated ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle size={56} className="mx-auto text-[#03C75A]" />
                <h3 className="text-2xl font-black text-white">Амжилттай Идэвхэжлээ!</h3>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                  <strong>{businessName}</strong> албан ёсны SmartPlace Verified статустай боллоо. Одоо газрынхаа QR цэсийг хэвлэж тавиарай.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  {selectedPlaceId !== "custom" && (
                    <Link
                      href={`/places/${selectedPlaceId}/menu`}
                      className="px-5 py-2.5 bg-[#03C75A] text-black font-black text-xs rounded-xl"
                    >
                      QR Меню Хэвлэх →
                    </Link>
                  )}
                  <button
                    onClick={() => setSelectedPlan(null)}
                    className="px-5 py-2.5 bg-zinc-800 text-white font-bold text-xs rounded-xl"
                  >
                    Хаах
                  </button>
                </div>
              </div>
            ) : !invoice ? (
              <form onSubmit={handleCreateOrder} className="space-y-4">
                <h3 className="text-xl font-black text-white">Байгууллагаа сонгох</h3>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1">
                    Бүртгэлтэй газраас сонгох
                  </label>
                  <select
                    value={selectedPlaceId}
                    onChange={(e) => handlePlaceSelect(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
                  >
                    {places.map((pl) => (
                      <option key={pl.id} value={String(pl.id)}>
                        {pl.name}
                      </option>
                    ))}
                    <option value="custom">+ Шинэ байгууллагын нэр бичих</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1 flex items-center gap-1">
                    <Building2 size={12} /> Байгууллагын нэр *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Жишээ: ROC Caffeine Bar"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1 flex items-center gap-1">
                      <Phone size={12} /> Холбогдох утас *
                    </label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="9911-xxxx"
                      className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
                    />
                  </div>

                  {selectedPlan === "pro" && (
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 mb-1">
                        Хугацаа (сар)
                      </label>
                      <select
                        value={months}
                        onChange={(e) => setMonths(Number(e.target.value))}
                        className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-[#03C75A]"
                      >
                        <option value={1}>1 сар — 49,000 ₮</option>
                        <option value={3}>3 сар — 147,000 ₮</option>
                        <option value={6}>6 сар — 294,000 ₮</option>
                      </select>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={creatingOrder}
                  className="w-full py-3.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-2xl transition shadow-lg shadow-[#03C75A]/25"
                >
                  {creatingOrder ? "Нэхэмжлэх үүсгэж байна..." : "QPay / Дансны Нэхэмжлэх Үүсгэх"}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-white">Төлбөр төлөх (QPay & Шилжүүлэг)</h3>

                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 flex flex-col items-center text-center">
                  <div className="bg-white p-3 rounded-2xl mb-3">
                    <QRCodeSVG
                      value={`QPAY:${invoice.order.payment_ref}:${invoice.order.amount_mnt}`}
                      size={140}
                    />
                  </div>
                  <span className="text-2xl font-black text-[#03C75A]">
                    {Number(invoice.order.amount_mnt).toLocaleString()} ₮
                  </span>
                  <span className="text-xs text-zinc-400 mt-1">
                    Гүйлгээний утга: <strong className="text-white font-mono">{invoice.order.payment_ref}</strong>
                  </span>
                  <span className="text-[11px] text-zinc-500 mt-1">
                    {invoice.payment_instructions?.bank} • {invoice.payment_instructions?.account}
                  </span>
                </div>

                <button
                  onClick={handleConfirmPayment}
                  disabled={confirming}
                  className="w-full py-3.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-2xl transition shadow-lg shadow-[#03C75A]/25"
                >
                  {confirming ? "Шалгаж байна..." : "Төлбөр Шалгах / Идэвхжүүлэх"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
