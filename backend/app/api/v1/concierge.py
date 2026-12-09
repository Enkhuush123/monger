from typing import List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Place

router = APIRouter()


class ConciergeRequest(BaseModel):
    query: str = ""
    lang: str = "mn"
    days: int = 1
    style: str = "all"


STYLE_CATEGORIES = {
    "all": ["attraction", "cafe", "restaurant", "hotel", "nightlife"],
    "coffee": ["cafe", "attraction"],
    "food": ["restaurant", "cafe"],
    "culture": ["attraction", "restaurant"],
    "nightlife": ["nightlife", "hotel", "restaurant"],
}

TIME_SLOTS = [
    ("09:30", "Өглөөний эхлэл", "아침 일정", "Morning Start", "午前のスタート"),
    ("11:30", "Кофе & Ажил", "커피 & 휴식", "Coffee Break", "コーヒータイム"),
    ("13:30", "Үдийн зоог", "점심 식사", "Lunch & Dining", "ランチ"),
    ("16:00", "Үзвэр & Зугаалга", "관광 명소", "Afternoon Sightseeing", "観光スポット"),
    ("19:30", "Оройн хоол", "저녁 식사", "Dinner Spot", "ディナー"),
    ("21:30", "Шөнийн амьдрал", "나이트라이프", "Evening Lounge", "ナイトライフ"),
]

TITLES = {
    "all": {
        "mn": "Улаанбаатарын Шилдэг Маршрут (SmartPlace Онцлох)",
        "ko": "울란바토르 핵심 명소 & 맛집 맞춤 코스 (Monger AI)",
        "en": "Ultimate Ulaanbaatar City Highlights Itinerary",
        "ja": "ウランバートル王道ハイライトコース",
    },
    "coffee": {
        "mn": "Залуусын Чимээгүй Ажлын & Кофены Аялал",
        "ko": "울란바토르 감성 스페셜티 카페 & 노마드 투어",
        "en": "Specialty Coffee & Remote Work Tour in UB",
        "ja": "スペシャルティコーヒー＆カフェ巡り",
    },
    "food": {
        "mn": "Монгол болон Олон Улсын Амтат Зоогийн Хөтөч",
        "ko": "울란바토르 미식 여행: 현지 전통식부터 파인다이닝까지",
        "en": "Ulaanbaatar Culinary & Fine Dining Trail",
        "ja": "ウランバートル極上グルメツアー",
    },
    "culture": {
        "mn": "Түүх, Соёл & Өв Уламжлалын Маршрут",
        "ko": "몽골 2,000년 역사 & 불교 문화 탐방 코스",
        "en": "Heritage, Museums & Royal History Route",
        "ja": "モンゴル歴史・寺院・文化探訪ルート",
    },
    "nightlife": {
        "mn": "Улаанбаатарын Шөнийн Гэрэл & Лоунж Аялал",
        "ko": "울란바토르 야경 루프탑 & 라이브 재즈 나이트 코스",
        "en": "UB Skyline Cocktails & Live Jazz Evening",
        "ja": "ウランバートル夜景＆ライブジャズナイト",
    },
}

TIPS = {
    "mn": [
        "Баталгаажсан (SmartPlace) газрууд руу QR цэсээр орж үнэ ханшийг урьдчилан хараарай.",
        "Оройн 17:00–19:00 цагийн хооронд хотын төвийн түгжрэл их тул алхах маршрут тохиромжтой.",
    ],
    "ko": [
        "인증된 SmartPlace 매장에서는 4개 국어 QR 메뉴판으로 가격과 사진을 바로 확인할 수 있습니다.",
        "오후 5시~7시는 시내 교통 체증이 심하므로 도보 이동 코스를 추천합니다.",
    ],
    "en": [
        "Open each verified SmartPlace's 4-language QR menu to preview prices before arriving.",
        "Downtown traffic peaks between 17:00–19:00; walking between central spots saves time.",
    ],
    "ja": [
        "認証済みSmartPlace店舗では多言語QRメニューから事前に料金とメニューを確認できます。",
        "17時〜19時は渋滞するため中心部は徒歩移動がおすすめです。",
    ],
}


def _pick_stop_reason(place: Place, lang: str) -> str:
    if lang == "ko":
        base = "한국어 메뉴 및 높은 평점(" + str(place.rating) + "★)으로 여행객 만족도가 가장 높은 검증 장소입니다."
        if place.is_verified:
            return "SmartPlace 공식 인증 • " + base
        return base
    if lang == "en":
        tag = "SmartPlace Verified • " if place.is_verified else ""
        return f"{tag}Top rated ({place.rating}★) pick in {place.address}."
    if lang == "ja":
        tag = "SmartPlace認証 • " if place.is_verified else ""
        return f"{tag}高評価 ({place.rating}★) の人気スポット。"
    tag = "SmartPlace Баталгаажсан • " if place.is_verified else ""
    return f"{tag}Хэрэглэгчдийн {place.rating}★ үнэлгээтэй шилдэг сонголт."


@router.post("/plan")
def generate_concierge_plan(req: ConciergeRequest, db: Session = Depends(get_db)):
    lang = req.lang if req.lang in ("mn", "ko", "en", "ja") else "mn"
    days = max(1, min(3, req.days))
    style = req.style if req.style in STYLE_CATEGORIES else "all"

    allowed_cats = STYLE_CATEGORIES[style]
    all_places: List[Place] = (
        db.query(Place)
        .order_by(Place.is_featured.desc(), Place.is_verified.desc(), Place.rating.desc())
        .all()
    )

    preferred = [p for p in all_places if p.category in allowed_cats]
    fallback_rest = [p for p in all_places if p.category not in allowed_cats]
    ordered_pool = preferred + fallback_rest

    if req.query.strip():
        q_lower = req.query.strip().lower()
        boosted = [
            p for p in ordered_pool
            if q_lower in (p.name or "").lower()
            or q_lower in (p.name_en or "").lower()
            or q_lower in (p.description or "").lower()
            or q_lower in (p.category or "").lower()
        ]
        if boosted:
            rest = [p for p in ordered_pool if p not in boosted]
            ordered_pool = boosted + rest

    target_stops = min(len(ordered_pool), max(3, days * 3))
    selected = ordered_pool[:target_stops]

    stops = []
    slot_lang_idx = {"mn": 1, "ko": 2, "en": 3, "ja": 4}[lang]
    for idx, pl in enumerate(selected):
        slot = TIME_SLOTS[idx % len(TIME_SLOTS)]
        day_num = (idx // 3) + 1
        stops.append({
            "day": day_num,
            "time_slot": slot[0],
            "label": slot[slot_lang_idx],
            "reason": _pick_stop_reason(pl, lang),
            "place": {
                "id": pl.id,
                "name": pl.name,
                "name_en": pl.name_en,
                "category": pl.category,
                "rating": pl.rating,
                "review_count": pl.review_count,
                "address": pl.address,
                "working_hours": pl.working_hours,
                "image_url": pl.image_url,
                "is_verified": pl.is_verified,
                "is_featured": pl.is_featured,
                "price_level": pl.price_level,
                "latitude": pl.latitude,
                "longitude": pl.longitude,
            },
        })

    estimated_budget_mnt = days * 145000
    summaries = {
        "mn": f"{days} өдрийн хугацаанд Улаанбаатарын шилдэг {len(stops)} газраар аялах ухаалаг маршрут.",
        "ko": f"{days}일 동안 울란바토르 최고의 명소·카페·맛집 {len(stops)}곳을 효율적으로 둘러보는 코스입니다.",
        "en": f"Curated {days}-day Ulaanbaatar route covering {len(stops)} top verified venues.",
        "ja": f"{days}日間でウランバートル厳選{len(stops)}スポットを巡るスマートプラン。",
    }

    return {
        "title": TITLES[style][lang],
        "summary": summaries[lang],
        "days": days,
        "style": style,
        "estimated_budget_mnt": estimated_budget_mnt,
        "tips": TIPS[lang],
        "stops": stops,
    }
