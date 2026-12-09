export interface PlaceReviewItem {
  id: number;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface PlaceMenuItemData {
  id: number;
  place_id: number;
  category: string;
  name_mn: string;
  name_en?: string;
  name_ko?: string;
  name_ja?: string;
  description_mn?: string;
  description_en?: string;
  description_ko?: string;
  description_ja?: string;
  price_mnt: number;
  image_url?: string;
  is_popular?: boolean;
  is_available?: boolean;
}

export interface PlaceItem {
  id: number;
  name: string;
  name_en: string;
  category: "restaurant" | "cafe" | "hotel" | "attraction" | "nightlife";
  description: string;
  description_en: string;
  address: string;
  phone: string;
  working_hours: string;
  image_url: string;
  rating: number;
  review_count: number;
  is_verified: boolean;
  is_featured: boolean;
  price_level: string;
  latitude: number;
  longitude: number;
  subscription_tier?: string;
  reviews?: PlaceReviewItem[];
  menu_items?: PlaceMenuItemData[];
}

export const DEFAULT_PLACES: PlaceItem[] = [
  {
    id: 1,
    name: "Чингис Хаан Үндэсний Музей",
    name_en: "Chinggis Khaan National Museum",
    category: "attraction",
    description: "Монголын төрт ёсны 2000 гаруй жилийн түүхийг харуулсан Азийн тэргүүлэгч орчин үеийн музей.",
    description_en: "A state-of-the-art modern museum displaying over 2,000 years of nomadic statehood and royal imperial heritage.",
    address: "Чингэлтэй дүүрэг, Ж.Самбуугийн гудамж (Тусгаар тогтнолын талбайн хойд талд)",
    phone: "7021-2222",
    working_hours: "09:00 - 17:00 (Мягмар амарна • Зун 09:00 - 20:00)",
    image_url: "/places/chinggis-museum.jpg",
    rating: 4.9,
    review_count: 38,
    is_verified: true,
    is_featured: true,
    price_level: "₮₮",
    latitude: 47.9214,
    longitude: 106.9175,
    subscription_tier: "pro",
    reviews: [
      { id: 101, author_name: "Min-jun Kim (한국)", rating: 5, comment: "시설이 매우 현대적이고 오디오 가이드가 잘 되어 있어서 몽골 역사를 이해하기에 최고였습니다. 꼭 가보세요!", created_at: "2025-11-02T10:00:00Z" },
      { id: 102, author_name: "Sarah Jenkins (UK)", rating: 5, comment: "Spectacular curation and stunning artifacts. Truly world class museum!", created_at: "2025-11-04T12:30:00Z" },
      { id: 103, author_name: "Билгүүн", rating: 5, comment: "Монгол хүн бүрийн заавал очиж үзэх ёстой бахархалт газар. Хөтөч тайлбарлагч нар маш чадварлаг.", created_at: "2025-11-06T15:20:00Z" }
    ],
    menu_items: [
      {
        id: 1001, place_id: 1, category: "Тасалбар",
        name_mn: "Насанд хүрэгчдийн тасалбар", name_en: "Adult Admission Ticket", name_ko: "성인 입장권", name_ja: "大人入場券",
        description_mn: "Бүх давхрын байнгын үзэсгэлэн үзэх үндсэн тасалбар", description_en: "Full access to all permanent exhibition halls", description_ko: "전체 상설 전시관 관람 가능", description_ja: "全常設展示室の観覧チケット",
        price_mnt: 30000, is_popular: true
      },
      {
        id: 1002, place_id: 1, category: "Тасалбар",
        name_mn: "Оюутан & Сурагч", name_en: "Student / Youth Ticket", name_ko: "학생 할인 입장권", name_ja: "学生割引券",
        description_mn: "Үнэмлэх шалгана (18 хүртэлх нас / оюутан)", description_en: "Valid student ID required at entry", description_ko: "학생증 지참 시 적용", description_ja: "学生証提示で割引適用",
        price_mnt: 15000, is_popular: false
      },
      {
        id: 1003, place_id: 1, category: "Үйлчилгээ",
        name_mn: "4 хэлтэй Аудио Хөтөч", name_en: "Multilingual Audio Guide", name_ko: "한국어 오디오 가이드 대여", name_ja: "多言語音声ガイド",
        description_mn: "Монгол, Солонгос, Англи, Япон хэлээр тайлбар сонсох төхөөрөмж", description_en: "Interactive headset guide in MN, KO, EN, JA", description_ko: "한국어/영어/일본어 지원 전문 해설 단말기", description_ja: "日本語・韓国語・英語対応の音声解説",
        price_mnt: 10000, is_popular: true
      }
    ]
  },
  {
    id: 2,
    name: "ROC Caffeine Bar",
    name_en: "ROC Caffeine Bar",
    category: "cafe",
    description: "Улаанбаатарын тусгай кофены соёлыг түгээгч, шилдэг бариста нарын бүтээл, тохилог орчин.",
    description_en: "Premier specialty coffee shop in Ulaanbaatar, renowned for artisan espresso roasts and cozy work-friendly atmosphere.",
    address: "Сүхбаатар дүүрэг, 4-р хороо, Б.Цэрэндоржийн гудамж 4 (Усан оргилуурын баруун талд)",
    phone: "7721-3333",
    working_hours: "07:00 - 20:00 (Лхагва–Ням: 07:00 - 00:00)",
    image_url: "/places/roc-caffeine.webp",
    rating: 4.8,
    review_count: 24,
    is_verified: true,
    is_featured: true,
    price_level: "₮₮",
    latitude: 47.9163,
    longitude: 106.9062,
    subscription_tier: "pro",
    reviews: [
      { id: 201, author_name: "Ji-hye Park", rating: 5, comment: "서울의 힙한 성수동 카페에 온 듯한 감성! 플랫화이트와 바나나브레드가 정말 맛있습니다.", created_at: "2025-11-05T09:15:00Z" },
      { id: 202, author_name: "Номин", rating: 5, comment: "Ажиллахад болон найзуудтайгаа уулзахад хамгийн тухтай орчинтой кофе шоп.", created_at: "2025-11-07T14:40:00Z" }
    ],
    menu_items: [
      {
        id: 2001, place_id: 2, category: "Кофе",
        name_mn: "ROC Signature Flat White", name_en: "ROC Signature Flat White", name_ko: "ROC 시그니처 플랫화이트", name_ja: "ROC シグネチャー・フラットホワイト",
        description_mn: "Шинэхэн хуурсан Этиоп үрийн давхар эспрессо, торгомсог сүү", description_en: "Double ristretto with velvety micro-foam milk", description_ko: "신선한 원두 더블 샷과 부드러운 스팀 밀크", description_ja: "濃厚ダブルエスプレッソと滑らかミルク",
        price_mnt: 9500, is_popular: true
      },
      {
        id: 2002, place_id: 2, category: "Кофе",
        name_mn: "Хүйтэн V60 Pour Over", name_en: "Iced V60 Pour Over", name_ko: "아이스 핸드드립 (V60)", name_ja: "アイス V60 ハンドドリップ",
        description_mn: "Жимслэг үнэр амттай тусгай сортын шүүсэн кофе", description_en: "Single-origin floral & bright filter coffee", description_ko: "화사한 산미와 향이 살아있는 스페셜티 드립", description_ja: "フルーティーなシングルオリジン抽出",
        price_mnt: 12000, is_popular: true
      },
      {
        id: 2003, place_id: 2, category: "Десерт",
        name_mn: "Гар хийцийн Банана Брэд", name_en: "Warm Banana Walnut Bread", name_ko: "수제 바나나 월넛 브레드", name_ja: "自家製バナナくるみブレッド",
        description_mn: "Зөөлөн шарсан хушга, цөцгийтэй халуун кекс", description_en: "Served warm with whipped salted butter", description_ko: "따뜻하게 구워낸 진한 바나나 브레드", description_ja: "くるみ入りの温かい自家製ブレッド",
        price_mnt: 11000, is_popular: false
      }
    ]
  },
  {
    id: 3,
    name: "Modern Nomads Ресторан",
    name_en: "Modern Nomads Restaurant",
    category: "restaurant",
    description: "Уламжлалт монгол хоолыг европ соёлтой хослуулсан, гадаад дотоодын зочдын дуртай газар.",
    description_en: "Famous traditional Mongolian restaurant offering modern fusion nomadic cuisine, buuz, and steppe delicacies.",
    address: "Сүхбаатар дүүрэг, Бага тойруу (Metro Mall-ийн урд талд)",
    phone: "11-318744",
    working_hours: "10:00 - 23:00",
    image_url: "/places/modern-nomads.webp",
    rating: 4.7,
    review_count: 42,
    is_verified: true,
    is_featured: false,
    price_level: "₮₮",
    latitude: 47.9234,
    longitude: 106.9210,
    subscription_tier: "pro",
    reviews: [
      { id: 301, author_name: "Kenji Sato (Japan)", rating: 5, comment: "羊肉の臭みが全くなく、ボーズとホーショールが絶品でした。スタッフも親切です。", created_at: "2025-11-03T18:00:00Z" },
      { id: 302, author_name: "Тэмүүлэн", rating: 5, comment: "Гадаадаас ирсэн найзуудаа дагуулж очиход нүүр улайхааргүй найдвартай ресторан.", created_at: "2025-11-06T19:30:00Z" }
    ],
    menu_items: [
      {
        id: 3001, place_id: 3, category: "Үндсэн хоол",
        name_mn: "Талын Хуушуур & Бууз Сет", name_en: "Nomadic Khuushuur & Buuz Platter", name_ko: "몽골 전통 보즈 & 호쇼르 세트", name_ja: "モンゴル伝統ボーズ＆ホーショール",
        description_mn: "Сонгодог гараар чимхсэн бууз болон шаржигнуур хуушуурын иж бүрдэл", description_en: "Hand-pinched steamed beef buuz and crispy golden khuushuur", description_ko: "육즙 가득한 전통 보즈와 바삭한 호쇼르 모듬", description_ja: "手包み蒸し餃子ボーズと揚げ餃子セット",
        price_mnt: 28000, is_popular: true
      },
      {
        id: 3002, place_id: 3, category: "Үндсэн хоол",
        name_mn: "Монгол Хорхог (Чулуун шарлага)", name_en: "Stone-Roasted Mongolian Khorkhog", name_ko: "몽골 전통 양고기 찜 (허르헉)", name_ja: "モンゴル名物石焼き肉ホルホグ",
        description_mn: "Халуун чулуунд жигнэсэн зөөлөн хонины мах, ногоо", description_en: "Slow-cooked lamb steamed with river stones and root veggies", description_ko: "뜨거운 돌로 쪄내어 잡내 없이 부드러운 전통 양고기", description_ja: "熱い石で蒸し焼きにした柔らか羊肉料理",
        price_mnt: 45000, is_popular: true
      },
      {
        id: 3003, place_id: 3, category: "Ундаа",
        name_mn: "Халуун Чацарганын Шүүс", name_en: "Hot Sea Buckthorn Vitamin Tea", name_ko: "따뜻한 비타민 차차르간 주스", name_ja: "温かいサジー（シーバックソーン）茶",
        description_mn: "Монголын зэрлэг чацаргана, зөгийн балтай", description_en: "Wild Mongolian sea buckthorn berries with raw honey", description_ko: "몽골 야생 비타민 나무 열매와 꿀 블렌딩", description_ja: "モンゴル産サジーと蜂蜜の健康ドリンク",
        price_mnt: 9000, is_popular: false
      }
    ]
  },
  {
    id: 4,
    name: "The Blue Sky Hotel & Lounge",
    name_en: "The Blue Sky Hotel & Lounge",
    category: "hotel",
    description: "Сүхбаатарын талбайн хажууд байрлах тансаг зэрэглэлийн зочид буудал, панорама харагдацтай лоунж.",
    description_en: "Iconic sail-shaped 5-star hotel located right in the city center with panoramic skyline cocktail lounges.",
    address: "Сүхбаатар дүүрэг, 1-р хороо, Энхтайваны өргөн чөлөө 17",
    phone: "7010-0505",
    working_hours: "24 цаг",
    image_url: "/places/blue-sky.jpg",
    rating: 4.8,
    review_count: 56,
    is_verified: true,
    is_featured: true,
    price_level: "₮₮₮",
    latitude: 47.9163,
    longitude: 106.9189,
    subscription_tier: "enterprise",
    reviews: [
      { id: 401, author_name: "Michael Chang", rating: 5, comment: "The 23rd floor lounge offers the best night view of Sukhbaatar square. Excellent cocktails and service.", created_at: "2025-11-01T21:00:00Z" }
    ],
    menu_items: [
      {
        id: 4001, place_id: 4, category: "Лоунж",
        name_mn: "Sky Lounge Signature Cocktail", name_en: "Sky Lounge 23F Cocktail", name_ko: "스카이 라운지 23층 시그니처 칵테일", name_ja: "23階スカイラウンジ・カクテル",
        description_mn: "23 давхраас Сүхбаатарын талбайг харж уух онцгой коктейль", description_en: "Crafted gin & sea buckthorn cocktail with skyline view", description_ko: "수흐바타르 광장 야경과 함께 즐기는 시그니처 칵테일", description_ja: "広場を一望しながら味わう特製カクテル",
        price_mnt: 35000, is_popular: true
      },
      {
        id: 4002, place_id: 4, category: "Өрөө",
        name_mn: "Deluxe City View Өрөө", name_en: "Deluxe City View Room", name_ko: "디럭스 시티뷰 객실 (1박)", name_ja: "デラックス・シティビュー客室",
        description_mn: "Өглөөний цай, фитнес болон спа орох эрхтэй 1 хоногийн үнэ", description_en: "Includes breakfast buffet and wellness club access", description_ko: "조식 뷔페 및 피트니스/사우나 무료 이용 포함", description_ja: "朝食ビュッフェ・スパ利用込み（1泊）",
        price_mnt: 580000, is_popular: true
      },
      {
        id: 4003, place_id: 4, category: "Хоол",
        name_mn: "Prime Ribeye Steak 300g", name_en: "Aged Mongolian Prime Ribeye", name_ko: "프리미엄 몽골산 립아이 스테이크", name_ja: "特選モンゴル牛リブロースステーキ",
        description_mn: "Шарсан ногоо, хар перецний сүмстэй стейк", description_en: "Char-grilled 300g ribeye with peppercorn jus", description_ko: "참숯에 구운 육즙 가득한 스테이크와 구운 야채", description_ja: "炭火焼きリブアイステーキ・特製ソース",
        price_mnt: 92000, is_popular: false
      }
    ]
  },
  {
    id: 5,
    name: "Fat Cat Jazz Club",
    name_en: "Fat Cat Jazz Club",
    category: "nightlife",
    description: "Улаанбаатарын амьд жазз хөгжмийн өлгий, тухтай лоунж, олон улсын коктейль.",
    description_en: "Intimate live jazz club and cocktail speakeasy featuring talented local musicians and vibrant nightlife.",
    address: "Сүхбаатар дүүрэг, Жамьян гүний гудамж 5/1 (Veranda рестораны B1 давхар)",
    phone: "7509-8787",
    working_hours: "18:00 - 01:00 (Ням гарагт амарна)",
    image_url: "/places/fat-cat.jpg",
    rating: 4.9,
    review_count: 31,
    is_verified: true,
    is_featured: false,
    price_level: "₮₮",
    latitude: 47.9149,
    longitude: 106.9182,
    subscription_tier: "free",
    reviews: [
      { id: 501, author_name: "Ариунаа", rating: 5, comment: "Улаанбаатарт амьд хөгжим сонсож, тухтай ярилцаж суух хамгийн гоё сэтгэл татам газар.", created_at: "2025-11-08T22:15:00Z" }
    ],
    menu_items: [
      {
        id: 5001, place_id: 5, category: "Коктейль",
        name_mn: "Smoked Old Fashioned", name_en: "Smoked Bourbon Old Fashioned", name_ko: "스모크드 올드 패션드 칵테일", name_ja: "スモークド・オールドファッションド",
        description_mn: "Царс модны утаагаар амталсан сонгодог виски коктейль", description_en: "Oak-smoked bourbon, bitters, and orange peel", description_ko: "오크향 스모킹 퍼포먼스가 곁들여진 클래식 위스키", description_ja: "オークの香りをまとわせたクラシックカクテル",
        price_mnt: 32000, is_popular: true
      },
      {
        id: 5002, place_id: 5, category: "Тасалбар",
        name_mn: "Live Jazz Night Entry", name_en: "Live Jazz Session Cover", name_ko: "라이브 재즈 공연 입장권", name_ja: "ライブジャズ・チャージ",
        description_mn: "Орой бүр 21:00 цагаас амьд жазз хөгжмийн тоглолт", description_en: "Nightly live quartet performance starting 21:00", description_ko: "매일 밤 9시 시작하는 몽골 정상급 재즈 밴드 공연", description_ja: "毎晩21時からの生演奏ミュージックチャージ",
        price_mnt: 25000, is_popular: true
      },
      {
        id: 5003, place_id: 5, category: "Зууш",
        name_mn: "Cheese & Charcuterie Board", name_en: "Artisan Cheese & Wine Platter", name_ko: "와인 & 치즈 플래터", name_ja: "チーズ＆シャルキュトリー盛り合わせ",
        description_mn: "Олон төрлийн бяслаг, самар, чидун жимсний таваг", description_en: "Imported cheeses, olives, and toasted baguette", description_ko: "선별된 고급 치즈와 올리브, 견과류 플래터", description_ja: "厳選チーズと生ハム・オリーブの盛り合わせ",
        price_mnt: 48000, is_popular: false
      }
    ]
  },
  {
    id: 6,
    name: "Shangri-La Hotel Ulaanbaatar",
    name_en: "Shangri-La Hotel Ulaanbaatar",
    category: "hotel",
    description: "Улаанбаатарын тэргүүлэх 5 одтой олон улсын зочид буудал, тансаг спа, дээд зэрэглэлийн үйлчилгээ.",
    description_en: "Premier 5-star international hotel in downtown Ulaanbaatar with luxury spa, fine dining, and executive suites.",
    address: "Сүхбаатар дүүрэг, 1-р хороо, Олимпийн гудамж 19",
    phone: "7702-9999",
    working_hours: "24 цаг",
    image_url: "/places/shangri-la.jpg",
    rating: 4.9,
    review_count: 67,
    is_verified: true,
    is_featured: true,
    price_level: "₮₮₮",
    latitude: 47.9130,
    longitude: 106.9248,
    subscription_tier: "enterprise",
    reviews: [
      { id: 601, author_name: "James L.", rating: 5, comment: "First-class service and outstanding breakfast buffet. Best hotel in UB hands down.", created_at: "2025-11-07T08:30:00Z" }
    ],
    menu_items: [
      {
        id: 6001, place_id: 6, category: "Буфет",
        name_mn: "Cafe Park Олон Улсын Буфет", name_en: "Cafe Park International Buffet", name_ko: "카페 파크 인터내셔널 뷔페", name_ja: "カフェパーク・インターナショナルビュッフェ",
        description_mn: "Далайн гаралтай хоол, Ази болон Европ хоолны дээд зэрэглэлийн буфет", description_en: "Seafood, sushi, grill, and artisan dessert spread", description_ko: "해산물, 스시, 그릴 요리를 무제한으로 즐기는 특급 뷔페", description_ja: "シーフードやグリル料理が揃う豪華ビュッフェ",
        price_mnt: 135000, is_popular: true
      },
      {
        id: 6002, place_id: 6, category: "Спа",
        name_mn: "CHI Spa Алжаал Тайлах Массаж", name_en: "CHI Spa Signature Massage (60m)", name_ko: "CHI 스파 시그니처 아로마 마사지 (60분)", name_ja: "CHIスパ・シグネチャーマッサージ",
        description_mn: "Байгалийн эфирийн тостой бүтэн биеийн алжаал тайлах спа", description_en: "60-minute deep relaxation aromatic oil therapy", description_ko: "여행의 피로를 풀어주는 5성급 호텔 럭셔리 스파", description_ja: "天然アロマオイルを使用した極上の癒しセラピー",
        price_mnt: 260000, is_popular: true
      },
      {
        id: 6003, place_id: 6, category: "Цай",
        name_mn: "Lobby Lounge Afternoon Tea", name_en: "Royal Afternoon Tea Set (2 Pax)", name_ko: "로비 라운지 애프터눈 티 세트 (2인)", name_ja: "ロビーラウンジ・アフタヌーンティー",
        description_mn: "2 хүний тансаг цай, макарон болон амттаны иж бүрдэл", description_en: "3-tier pastry stand with premium loose-leaf teas", description_ko: "우아한 3단 디저트 트레이와 프리미엄 홍차 세트", description_ja: "3段ティースタンドと厳選紅茶のペアセット",
        price_mnt: 98000, is_popular: false
      }
    ]
  },
  {
    id: 7,
    name: "UBean Coffee Roasters",
    name_en: "UBean Coffee Roasters",
    category: "cafe",
    description: "Шинэхэн хуурсан тусгай сортын кофе, амтат десерт, залуусын бүтээлч уур амьсгалтай тухтай кофе шоп.",
    description_en: "Artisan specialty coffee roastery offering freshly roasted origin beans and cozy laptop-friendly workspaces.",
    address: "Баянзүрх дүүрэг, 13-р хороолол, Намъяанжү соёлын төвийн 2 давхар",
    phone: "9638-2326",
    working_hours: "10:00 - 18:00",
    image_url: "/places/ubean-coffee.webp",
    rating: 4.8,
    review_count: 19,
    is_verified: true,
    is_featured: false,
    price_level: "₮₮",
    latitude: 47.9158,
    longitude: 106.9428,
    subscription_tier: "pro",
    menu_items: [
      {
        id: 7001, place_id: 7, category: "Кофе",
        name_mn: "UBean Iced Caramel Latte", name_en: "Iced Salted Caramel Latte", name_ko: "아이스 솔티드 카라멜 라떼", name_ja: "アイス・ソルトキャラメルラテ",
        description_mn: "Гэрийн жороор бэлтгэсэн давслаг карамель сүмстэй латте", description_en: "House-made salted caramel with specialty espresso", description_ko: "수제 솔티드 카라멜 시럽이 어우러진 달콤 짭짤한 라떼", description_ja: "自家製塩キャラメルソース使用の特製ラテ",
        price_mnt: 10500, is_popular: true
      },
      {
        id: 7002, place_id: 7, category: "Десерт",
        name_mn: "Баск Чизкейк", name_en: "Burnt Basque Cheesecake", name_ko: "바스크 번트 치즈케이크", name_ja: "バスクチーズケーキ",
        description_mn: "Зөөлөн хайлдаг өтгөн бяслагтай Испани жор", description_en: "Creamy caramelized center cheesecake slice", description_ko: "입안에서 사르르 녹는 진한 풍미의 스페인식 치즈케이크", description_ja: "とろける食感の濃厚バスクチーズケーキ",
        price_mnt: 14500, is_popular: true
      },
      {
        id: 7003, place_id: 7, category: "Өглөөний хоол",
        name_mn: "Авокадо Тост & Өндөг", name_en: "Sourdough Avocado Toast", name_ko: "아보카도 수란 사워도우 토스트", name_ja: "アボカドサワードウ・トースト",
        description_mn: "Шарсан талх, нухсан авокадо, пош өндөг", description_en: "Artisan sourdough topped with poached egg & chili flakes", description_ko: "브런치로 인기 만점인 신선한 아보카도 오픈 토스트", description_ja: "ポーチドエッグ乗せヘルシーアボカドトースト",
        price_mnt: 19500, is_popular: false
      }
    ]
  },
  {
    id: 8,
    name: "Чойжин Ламын Сүм Музей",
    name_en: "Choijin Lama Temple Museum",
    category: "attraction",
    description: "XX зууны эхэн үеийн буддын шашны хосгүй уран барилга, цам хайлгын нандин өв дурсгалууд.",
    description_en: "Breathtaking early 20th-century Buddhist architectural complex preserving exquisite Tsam religious art and statues.",
    address: "Сүхбаатар дүүрэг, 1-р хороо, Жамьян гүний гудамж 18 (Сүхбаатарын талбайн урд)",
    phone: "11-324788",
    working_hours: "09:00 - 17:00 (Даваа гарагт амарна)",
    image_url: "/places/choijin-lama.jpg",
    rating: 4.8,
    review_count: 27,
    is_verified: true,
    is_featured: false,
    price_level: "₮₮",
    latitude: 47.9144,
    longitude: 106.9186,
    subscription_tier: "free",
    menu_items: [
      {
        id: 8001, place_id: 8, category: "Тасалбар",
        name_mn: "Музей Үзэх Тасалбар", name_en: "Temple Museum Admission", name_ko: "사원 박물관 입장권", name_ja: "寺院博物館・入場券",
        description_mn: "Гол сүм, цамын баг, Занабазарын бүтээлүүдийг үзэх эрх", description_en: "Includes access to all 5 historic temple halls", description_ko: "고대 몽골 불교 사원 전각 및 유물 관람권", description_ja: "5つの歴史的寺院堂の拝観チケット",
        price_mnt: 20000, is_popular: true
      },
      {
        id: 8002, place_id: 8, category: "Үйлчилгээ",
        name_mn: "Зураг Авах Зөвшөөрөл", name_en: "Interior Photo Pass", name_ko: "내부 사진 촬영 허가증", name_ja: "館内写真撮影パス",
        description_mn: "Сүмийн доторх нандин бүтээлүүдийн гэрэл зураг авах эрх", description_en: "Non-flash photography permit inside halls", description_ko: "사원 내부 유물 사진 촬영 가능 (플래시 금지)", description_ja: "堂内での記念撮影許可証（フラッシュ禁止）",
        price_mnt: 25000, is_popular: false
      },
      {
        id: 8003, place_id: 8, category: "Хөтөч",
        name_mn: "Түүхэн Тайлбарлагч Хөтөч", name_en: "Private English/Korean Guide", name_ko: "프라이빗 한국어/영어 해설 투어", name_ja: "専属ガイドツアー",
        description_mn: "45 минутын түүх соёлын дэлгэрэнгүй тайлбар", description_en: "45-minute curated historical storytelling tour", description_ko: "45분간 진행되는 전문 역사 해설 투어", description_ja: "歴史背景を詳しく学ぶ45分ガイドツアー",
        price_mnt: 35000, is_popular: true
      }
    ]
  },
  {
    id: 9,
    name: "Veranda Mediterranean Restaurant",
    name_en: "Veranda Restaurant",
    category: "restaurant",
    description: "Чойжин сүмийг тольдон харах панорама тагт, гар хийцийн итали паста, сонгодог пицца, дарсны цуглуулга.",
    description_en: "Chic Mediterranean dining overlooking the ancient temple with handmade pastas, artisan pizzas, and fine wines.",
    address: "Сүхбаатар дүүрэг, Жамьян гүний гудамж 5/1 (Чойжин сүмийн хажууд)",
    phone: "11-330818",
    working_hours: "12:00 - 00:00 (Бямба–Ням: 12:00 - 22:00)",
    image_url: "/places/veranda.webp",
    rating: 4.7,
    review_count: 45,
    is_verified: true,
    is_featured: true,
    price_level: "₮₮",
    latitude: 47.9149,
    longitude: 106.9181,
    subscription_tier: "pro",
    menu_items: [
      {
        id: 9001, place_id: 9, category: "Паста",
        name_mn: "Трюфель Мөөгтэй Гар Хийцийн Паста", name_en: "Black Truffle Tagliatelle", name_ko: "블랙 트러플 수제 파스타", name_ja: "黒トリュフの手打ちパスタ",
        description_mn: "Шинэ пармезан бяслаг, хар трюфелийн тостой гар хийцийн паста", description_en: "Fresh handmade pasta with black truffle cream & parmesan", description_ko: "매일 직접 뽑는 생면에 진한 트러플 크림 소스", description_ja: "トリュフの香り豊かな本格自家製生パスタ",
        price_mnt: 42000, is_popular: true
      },
      {
        id: 9002, place_id: 9, category: "Пицца",
        name_mn: "Модон Зуухны Маргарита Пицца", name_en: "Wood-Fired Margherita DOC", name_ko: "화덕 마르게리타 피자", name_ja: "薪窯焼きマルゲリータ",
        description_mn: "Шинэ моцарелла, базилик навч, Итали улаан лоолийн сүмс", description_en: "Buffalo mozzarella, San Marzano tomatoes & fresh basil", description_ko: "참나무 화덕에서 구워낸 정통 나폴리 피자", description_ja: "薪窯で焼き上げた本場ナポリ風ピッツァ",
        price_mnt: 34000, is_popular: true
      },
      {
        id: 9003, place_id: 9, category: "Дарс",
        name_mn: "Итали Улаан Дарс (Хундага)", name_en: "Chianti Classico (Glass)", name_ko: "이탈리아 끼안티 레드 와인 (글라스)", name_ja: "イタリア産赤ワイン（グラス）",
        description_mn: "Чойжин сүмийн панорама тагтанд зориулсан сонгодог дарс", description_en: "Velvety Tuscan red wine served at cellar temp", description_ko: "초이진 사원 뷰와 완벽하게 어울리는 레드 와인", description_ja: "寺院を望むテラスにぴったりの上質赤ワイン",
        price_mnt: 28000, is_popular: false
      }
    ]
  },
  {
    id: 10,
    name: "Zaisan Hill Complex",
    name_en: "Zaisan Hill Complex",
    category: "attraction",
    description: "Улаанбаатар хотыг бүхэлд нь тольдон харах шилэн гүүр, үзвэр үйлчилгээ, кино театр, дээд зэрэглэлийн ресторанууд.",
    description_en: "Iconic modern lifestyle hub at Zaisan with panoramic glass skywalk, fine restaurants, shopping, and entertainment.",
    address: "Хан-Уул дүүрэг, 11-р хороо, Дүнжингарав 14, Зайсан толгой",
    phone: "7510-0000",
    working_hours: "10:00 - 24:00",
    image_url: "/places/zaisan-hill.jpg",
    rating: 4.8,
    review_count: 52,
    is_verified: true,
    is_featured: true,
    price_level: "₮₮",
    latitude: 47.8861,
    longitude: 106.9158,
    subscription_tier: "pro",
    menu_items: [
      {
        id: 10001, place_id: 10, category: "Үзвэр",
        name_mn: "Шилэн Гүүр (Skywalk) Тасалбар", name_en: "Panoramic Glass Skywalk Pass", name_ko: "자이승 전망대 스카이워크 입장권", name_ja: "展望ガラス・スカイウォーク券",
        description_mn: "Хотын шөнийн гэрлийг 360 градус харах шилэн тавцан", description_en: "360-degree glass bridge overlooking Ulaanbaatar", description_ko: "울란바토르 시내가 한눈에 들어오는 아찔한 유리 전망대", description_ja: "ウランバートルの絶景を望む360度展望ブリッジ",
        price_mnt: 15000, is_popular: true
      },
      {
        id: 10002, place_id: 10, category: "Кино",
        name_mn: "VIP Лазер Кино Театр", name_en: "Prime Laser Cinema Ticket", name_ko: "프리미엄 레이저 영화관 티켓", name_ja: "プレミアムシネマ鑑賞券",
        description_mn: "Тухлаг хэвтдэг суудалтай орчин үеийн кино театр", description_en: "Recliner seating with Dolby Atmos surround sound", description_ko: "리클라이너 좌석과 돌비 사운드를 갖춘 최신 영화관", description_ja: "リクライニングシート完備の最新映画館",
        price_mnt: 22000, is_popular: false
      },
      {
        id: 10003, place_id: 10, category: "Хоол",
        name_mn: "Sunset Terrace Grill Set", name_en: "Zaisan Sunset BBQ Set", name_ko: "선셋 테라스 그릴 바비큐 세트", name_ja: "サンセット・グリルセット",
        description_mn: "Нар жаргахыг харж суунгаа идэх грилл махны цуглуулга", description_en: "Mixed grill platter served on the panoramic terrace", description_ko: "노을을 감상하며 즐기는 시그니처 그릴 플래터", description_ja: "夕景を楽しみながら味わうグリル盛り合わせ",
        price_mnt: 54000, is_popular: true
      }
    ]
  }
];

export const DEFAULT_ARTICLES = [
  {
    id: 1,
    title: "Монгол залуус хиймэл оюун ухаанд суурилсан шинэ хайлтын систем бүтээлээ",
    content: "Мэдээллийн эрин зуунд Монгол хэл дээрх мэдээлэл, нийтлэлүүдийг нэгтгэн хамгийн хурдан шуурхай хайх 'Monger' платформ шинэчлэгдсэн хувилбараа олон нийтэд танилцууллаа.\n\nСистем нь бодит цагийн мэдээ, чөлөөт блогоос гадна Улаанбаатарын шилдэг ресторан, кофе шоп, зочид буудлыг 4 хэлээр танилцуулах дижитал лавлах болон хиймэл оюун ухааны аяллын хөтчийг багтаажээ.\n\nЦаашид жижиг дунд бизнесүүд өөрсдийн 4 хэлтэй дижитал QR цэсийг үнэ төлбөргүй болон Pro багцаар үүсгэж, дотоод гадаадын жуулчдад хялбархан хүрэх боломжтой болсон байна.",
    image_url: "/places/blue-sky.jpg",
    category: { name: "Технологи", slug: "tech" },
    author: { username: "monger_reporter" },
    read_minutes: 3,
    views: 2450,
    created_at: "2025-12-08T08:00:00Z"
  },
  {
    id: 2,
    title: "Монголбанкны бодлогын хүү болон эдийн засгийн төлөв байдал",
    content: "Инфляцийн түвшин зорилтот хязгаарт тогтворжиж, гадаад худалдааны тэнцэл ашигтай гарснаар төгрөгийн ханш чангарах хандлагатай байна гэж эдийн засагчид дүгнэв.\n\nУул уурхайн экспортын орлогоос гадна аялал жуулчлал, технологийн салбарын гадаад валютын урсгал нэмэгдсэн нь дотоодын хувийн хэвшлийн зээлийн хүү буурах эерэг дохио болж байна.\n\nТөв банкнаас ирэх улирлуудад мөнгөний бодлогыг зөөлрүүлж, жижиг дунд бизнесүүдийг дэмжих хөтөлбөрүүдийг эрчимжүүлэхээр төлөвлөжээ.",
    image_url: "/places/shangri-la.jpg",
    category: { name: "Эдийн засаг", slug: "economy" },
    author: { username: "finance_ub" },
    read_minutes: 4,
    views: 1820,
    created_at: "2025-12-08T06:15:00Z"
  },
  {
    id: 3,
    title: "Солонгос, Япон жуулчдын урсгал ба Улаанбаатарын үйлчилгээний стандарт",
    content: "Монгол Улсыг зорих зүүн хойд Азийн жуулчдын тоо сүүлийн саруудад эрс нэмэгдэж, хотын төвийн ресторан, кофе шоп, музейн ачаалал 35 хувиар өссөн үзүүлэлттэй байна.\n\nЖуулчдад хамгийн их тулгардаг асуудал нь хэлний бэрхшээл болон цэс, үнийн ил тод бус байдал байдаг. Үүнийг шийдэх зорилгоор 4 хэлтэй дижитал QR меню болон AI маршрут зохиогч системүүд үйлчилгээний салбарт хурдацтай нэвтэрч эхэллээ.",
    image_url: "/places/chinggis-museum.jpg",
    category: { name: "Аялал & Соёл", slug: "travel" },
    author: { username: "nomad_travel" },
    read_minutes: 3,
    views: 2140,
    created_at: "2025-12-07T14:30:00Z"
  },
  {
    id: 4,
    title: "Nvidia болон OpenAI шинэ үеийн хиймэл оюуны чип, моделиудыг танилцууллаа",
    content: "Дэлхийн технологийн аваргууд тооцоолох хүчин чадлыг 3 дахин нэмэгдүүлж, эрчим хүчний зарцуулалтыг 40% бууруулсан дараагийн үеийн хиймэл оюуны архитектурыг амжилттай туршиж дууссанаа мэдээлэв.\n\nЭнэхүү дэвшил нь бодит цагийн дуу хоолойн орчуулга, ухаалаг хайлт болон бие даасан AI агентуудын хурдыг эрс нэмэгдүүлж, жижиг стартапууд бага зардлаар олон улсын түвшний бүтээгдэхүүн гаргах боломжийг нээж байна.",
    image_url: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&q=80",
    category: { name: "Технологи", slug: "tech" },
    author: { username: "tech_daily" },
    read_minutes: 3,
    views: 3100,
    created_at: "2025-12-07T09:00:00Z"
  },
  {
    id: 5,
    title: "Улаанбаатар хотын сэргээгдэх эрчим хүч ба ногоон тээврийн шинэчлэл",
    content: "Нийслэлийн захиргаанаас сэргээгдэх эрчим хүчний эх үүсвэрийг нэмэгдүүлэх болон цахилгаан нийтийн тээврийн паркийг өргөтгөх томоохон хөрөнгө оруулалтыг баталлаа.\n\nШинэ төслүүдийн хүрээнд гэр хорооллын дулаалга, нарны зайн станц болон нийтийн тээврийн ухаалаг удирдлагын системийг үе шаттайгаар нэвтрүүлэх юм.",
    image_url: "/places/zaisan-hill.jpg",
    category: { name: "Нийгэм", slug: "society" },
    author: { username: "city_watch" },
    read_minutes: 4,
    views: 1590,
    created_at: "2025-12-06T12:20:00Z"
  },
  {
    id: 6,
    title: "Азийн технологийн хөрөнгө оруулагчид Монголын финтек болон SaaS компаниудыг сонирхож эхлэв",
    content: "Сингапур, Сөүл, Токио хотын венчур сангууд Монголын программ хангамж, дижитал худалдаа болон орон нутгийн супер-апп стартапуудтай уулзалт хийж байна.\n\nХэрэглэгчийн суурь жижиг ч дижитал шилжилтийн хурд өндөр байгаа нь Монголын зах зээлийг бүс нутагтаа туршилтын талбар болоход давуу тал олгож байна гэж шинжээчид онцоллоо.",
    image_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&q=80",
    category: { name: "Дэлхий", slug: "world" },
    author: { username: "global_pulse" },
    read_minutes: 5,
    views: 1740,
    created_at: "2025-12-06T08:10:00Z"
  },
  {
    id: 7,
    title: "Чойжин ламын сүм музей шөнийн дижитал үзэсгэлэн нээх бэлтгэлээ хангажээ",
    content: "Улаанбаатар хотын төвд орших XX зууны эхэн үеийн уран барилгын хосгүй дурсгал Чойжин ламын сүм музей нь жуулчдад зориулсан гэрэлтүүлэг, олон хэлтэй тайлбарын шинэ системээ танилцуулав.\n\nЗочид ухаалаг утсаараа тайлбарыг 4 хэлээр уншиж, сүмийн түүхэн олдворуудтай илүү ойроос танилцах боломжтой болжээ.",
    image_url: "/places/choijin-lama.jpg",
    category: { name: "Аялал & Соёл", slug: "travel" },
    author: { username: "culture_mn" },
    read_minutes: 3,
    views: 1410,
    created_at: "2025-12-05T15:00:00Z"
  },
  {
    id: 8,
    title: "Дэлхийн кофены соёл ба Улаанбаатар дахь Specialty Coffee-ийн өсөлт",
    content: "Сүүлийн таван жилд Улаанбаатарт өөрийн хуурмал үртэй, олон улсын стандартын бариста нартай specialty кофе шопуудын тоо 4 дахин өсчээ.\n\nЗалуучууд болон зайнаас ажилладаг мэргэжилтнүүд чимээгүй орчин, хурдан интернэт, чанартай кофег илүүд үзэж байгаа нь энэ зах зээлийг тогтвортой тэлж байна.",
    image_url: "/places/roc-caffeine.webp",
    category: { name: "Нийгэм", slug: "society" },
    author: { username: "monger_reporter" },
    read_minutes: 3,
    views: 1960,
    created_at: "2025-12-05T10:30:00Z"
  }
];

export const DEFAULT_TRENDS = [
  { id: 1, keyword: "Monger Хайлт", count: 120 },
  { id: 2, keyword: "Чингис хаан музей", count: 98 },
  { id: 3, keyword: "Төгрөгийн ханш", count: 85 },
  { id: 4, keyword: "ROC кофе шоп", count: 74 },
  { id: 5, keyword: "AI Аяллын Хөтөч", count: 62 },
  { id: 6, keyword: "Шангри-Ла зочид буудал", count: 58 },
  { id: 7, keyword: "Улаанбаатар цаг агаар", count: 50 },
  { id: 8, keyword: "Сэргээгдэх эрчим хүч", count: 44 }
];

export const DEFAULT_BLOGS = [
  {
    id: 1,
    title: "Монголын технологийн стартапуудын ирээдүй: Бид хаашаа явж байна вэ?",
    content: "Бид дэлхийн жишигт нийцсэн өөрсдийн хайлтын систем, ухаалаг экосистемийг бүтээн хөгжүүлж чадах уу?\n\nӨнөөдөр жижиг багтай ч гэсэн хиймэл оюун ухаан, орчин үеийн үүлэн технологи ашигласнаар дэлхийн түвшний бүтээгдэхүүн гаргах боломж бүрэн нээлттэй болсон. Хамгийн чухал нь Монголын бодит хэрэгцээ буюу аялал жуулчлал, бизнесүүдийн дижитал шилжилтийг шийдэхээс эхлэх юм.\n\nХэрэв та шинэ бүтээгдэхүүн эхлүүлж байгаа бол хэрэглэгчээсээ хамгийн түрүүнд асуух зүйл бол 'Та үүний төлөө сард 49,000₮ төлөх үү?' гэдэг бодит үнэ цэнийн шалгуур юм.",
    image_url: "/places/blue-sky.jpg",
    topic: "Технологи",
    read_minutes: 4,
    likes: 84,
    username: "bat_tech",
    blog_title: "Tech Frontier Mongolia",
    views: 1280,
    blog: {
      title: "Tech Frontier Mongolia",
      user: { username: "bat_tech" }
    },
    created_at: "2025-12-08T10:00:00Z"
  },
  {
    id: 2,
    title: "Улаанбаатарын хамгийн тохилог ажиллах & уулзалт хийх кофе шопууд",
    content: "Номад болон зайнаас ажилладаг залуусын дунд өндөр үнэлгээ авсан, хурдан интернэт, тухтай ширээ, амтат кофетой шилдэг газруудын туршлагаас хуваалцаж байна.\n\n1. ROC Caffeine Bar (Цэрэндоржийн гудамж): Өглөө 07:00 цагаас нээгддэг тул эрт ажиллах дуртай хүмүүст хамгийн тохиромжтой.\n2. UBean Coffee Roasters (13-р хороолол): Өөрийн хуурсан үр болон чимээгүй тав тухтай орчинтой.\n\nЭдгээр газрууд нь зөвхөн кофе уух бус бүтээлч уулзалт хийх хотын соёлын төв болжээ.",
    image_url: "/places/roc-caffeine.webp",
    topic: "Кофе & Хоол",
    read_minutes: 3,
    likes: 112,
    username: "nomad_travel",
    blog_title: "UB Nomad Guide",
    views: 940,
    blog: {
      title: "UB Nomad Guide",
      user: { username: "nomad_travel" }
    },
    created_at: "2025-12-07T14:20:00Z"
  },
  {
    id: 3,
    title: "Солонгос жуулчид Монголд ирээд хамгийн их хайдаг 5 зүйл",
    content: "Сүүлийн 2 жилд Монгол Улс нь Солонгос залуусын хувьд хамгийн эрэлттэй аяллын чиглэл болсон.\n\nГэвч Улаанбаатарт буумагцаа тэдэнд хамгийн их дутагддаг зүйл бол солонгос хэл дээрх цэс, үнэ ханшийн ойлгомжтой лавлах болон бодит үнэлгээ юм. Монгол ресторанууд цэсээ QR код дээр 4 хэлээр тавьснаар жуулчдын захиалга дунджаар 25–30% өсдөг болохыг олон жишээ харуулж байна.\n\nДээр нь Чингис хаан музей, Зайсан толгой зэрэг маршрутыг урьдчилан төлөвлөж өгөх нь тэдний аяллыг гайхалтай болгодог.",
    image_url: "/places/modern-nomads.webp",
    topic: "Аялал",
    read_minutes: 5,
    likes: 145,
    username: "seoul_to_ub",
    blog_title: "Korea-Mongolia Bridge",
    views: 1620,
    blog: {
      title: "Korea-Mongolia Bridge",
      user: { username: "seoul_to_ub" }
    },
    created_at: "2025-12-06T16:45:00Z"
  },
  {
    id: 4,
    title: "Жижиг ресторан, кофе шоп хэрхэн Facebook Boost-гүйгээр үйлчлүүлэгч татах вэ?",
    content: "Олон байгууллага сар бүр сошиал медиа сурталчилгаанд 500,000₮–1,000,000₮ зарцуулдаг ч бодит үйлчлүүлэгч хэрхэн орж ирснийг хэмжиж чаддаггүй.\n\nҮүний оронд та: (1) Хайлтын систем болон газрын зураг дээр байршлаа баталгаажуулах, (2) Ширээ бүр дээрээ дижитал QR меню тавьж сэтгэгдэл цуглуулах, (3) Жуулчдын хэл дээр мэдээллээ оруулах нь урт хугацаандаа хамгийн хямд бөгөөд тогтвортой борлуулалт авчирдаг.",
    image_url: "/places/veranda.webp",
    topic: "Бизнес",
    read_minutes: 4,
    likes: 67,
    username: "ub_growth",
    blog_title: "Mongolia B2B Playbook",
    views: 830,
    blog: {
      title: "Mongolia B2B Playbook",
      user: { username: "ub_growth" }
    },
    created_at: "2025-12-05T11:10:00Z"
  },
  {
    id: 5,
    title: "Баасан гарагийн орой Улаанбаатарт амьд хөгжим, жазз сонсох гайхалтай үдэш",
    content: "Ажлын хүнд долоо хоногийн дараа чимээ шуугиан багатай, тансаг коктейль болон амьд хөгжмийн аялгуунд амрахыг хүсвэл Жамьян гүний гудамжийг зориорой.\n\nFat Cat Jazz Club-ийн дотно уур амьсгал эсвэл Blue Sky-ийн 23 давхраас хотын гэрлийг тольдох нь Улаанбаатарын шөнийн өөр нэгэн өнгө төрхийг мэдрүүлнэ.",
    image_url: "/places/fat-cat.jpg",
    topic: "Аялал",
    read_minutes: 3,
    likes: 93,
    username: "night_owl_ub",
    blog_title: "UB Lifestyle Journal",
    views: 1120,
    blog: {
      title: "UB Lifestyle Journal",
      user: { username: "night_owl_ub" }
    },
    created_at: "2025-12-04T20:00:00Z"
  },
  {
    id: 6,
    title: "0 төгрөгөөс эхэлсэн дижитал бизнесээ хэрхэн анхны 20 харилцагчтай болгох вэ?",
    content: "Стартапын эхний үед төгс код бичихээс илүү эхний 20 бодит хэрэглэгч, 20 төлбөр төлөгч байгууллагатай болох нь бүх зүйлийг шийддэг.\n\nӨөрийн хөлөөр явж уулзах, Instagram DM-ээр шууд товч бөгөөд үнэ цэнэтэй санал илгээх, эхний харилцагчдадаа өндөр анхаарал тавих нь ямар ч стартапын хамгийн найдвартай хөдөлгүүр юм.",
    image_url: "/places/ubean-coffee.webp",
    topic: "Стартап",
    read_minutes: 4,
    likes: 128,
    username: "bat_tech",
    blog_title: "Tech Frontier Mongolia",
    views: 1490,
    blog: {
      title: "Tech Frontier Mongolia",
      user: { username: "bat_tech" }
    },
    created_at: "2025-12-03T09:30:00Z"
  }
];

export const DEFAULT_PRIMARY_AD = {
  id: 1,
  title: "Monger SmartPlace — Бизнесээ Олон Улсын Түвшинд Сурталчил",
  description: "Та өөрийн ресторан, кофе шоп, зочид буудлаа Монгол, Англи, Солонгос, Япон хэлээр жуулчид болон дотоодын хэрэглэгчдэд шууд хүргээрэй.",
  target_url: "/pricing",
  image_url: "/places/blue-sky.jpg"
};
