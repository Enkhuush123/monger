from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from app.db.database import get_db
from app.db.models import Place, PlaceReview, PlaceMenuItem
from app.core.mn_search import score_mn_query
from app.schemas.schemas import (
    PlaceCreate,
    PlaceResponse,
    PlaceReviewCreate,
    PlaceReviewResponse,
    PlaceMenuItemCreate,
    PlaceMenuItemResponse,
)

router = APIRouter()

@router.get("", response_model=List[PlaceResponse])
@router.get("/", response_model=List[PlaceResponse])
def get_places(
    category: Optional[str] = None,
    q: Optional[str] = None,
    featured_only: bool = False,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """
    Газруудын жагсаалт (Ангилал, хайлт, онцолсоноор шүүх)
    """
    query = db.query(Place)

    if category and category != "all":
        query = query.filter(Place.category == category)

    if featured_only:
        query = query.filter(Place.is_featured == True)

    ordered = query.order_by(
        Place.is_featured.desc(),
        Place.rating.desc(),
        Place.review_count.desc()
    ).all()

    if q and q.strip():
        scored = []
        for idx, p in enumerate(ordered):
            s = score_mn_query(
                [p.name, p.name_en, p.category],
                [p.description, p.description_en, p.address],
                q,
            )
            if s > 0:
                scored.append((s, -idx, p))
        scored.sort(key=lambda tup: (tup[0], tup[1]), reverse=True)
        return [tup[2] for tup in scored][skip : skip + limit]

    return ordered[skip : skip + limit]


@router.get("/{place_id}", response_model=PlaceResponse)
def get_place_detail(place_id: int, db: Session = Depends(get_db)):
    """
    Нэг газрын дэлгэрэнгүй мэдээлэл & сэтгэгдлүүд
    """
    place = db.query(Place).filter(Place.id == place_id).first()
    if not place:
        raise HTTPException(status_code=404, detail="Газар олдсонгүй")
    return place


@router.post("", response_model=PlaceResponse)
@router.post("/", response_model=PlaceResponse)
def create_place(place_in: PlaceCreate, db: Session = Depends(get_db)):
    """
    Шинэ газар / бизнес бүртгүүлэх (SmartPlace)
    """
    db_place = Place(
        name=place_in.name,
        name_en=place_in.name_en,
        category=place_in.category,
        description=place_in.description,
        description_en=place_in.description_en,
        address=place_in.address,
        phone=place_in.phone,
        working_hours=place_in.working_hours,
        image_url=place_in.image_url,
        price_level=place_in.price_level,
        latitude=place_in.latitude if place_in.latitude is not None else 47.9188,
        longitude=place_in.longitude if place_in.longitude is not None else 106.9176,
        rating=5.0,
        review_count=0,
        is_verified=False,
        is_featured=False,
        subscription_tier="free",
    )
    db.add(db_place)
    db.commit()
    db.refresh(db_place)
    return db_place


@router.post("/{place_id}/reviews", response_model=PlaceReviewResponse)
def add_place_review(place_id: int, review_in: PlaceReviewCreate, db: Session = Depends(get_db)):
    """
    Газарт үнэлгээ (1-5 од) & сэтгэгдэл үлдээх
    """
    place = db.query(Place).filter(Place.id == place_id).first()
    if not place:
        raise HTTPException(status_code=404, detail="Газар олдсонгүй")

    rating_val = max(1, min(5, review_in.rating))

    db_review = PlaceReview(
        place_id=place.id,
        author_name=review_in.author_name or "Зочин",
        rating=rating_val,
        comment=review_in.comment
    )
    db.add(db_review)
    db.commit()
    db.refresh(db_review)

    # Газрын дундаж үнэлгээ болон сэтгэгдлийн тоог шинэчлэх
    all_ratings = db.query(PlaceReview.rating).filter(PlaceReview.place_id == place_id).all()
    if all_ratings:
        total = sum(r[0] for r in all_ratings)
        place.review_count = len(all_ratings)
        place.rating = round(total / len(all_ratings), 1)
        db.commit()

    return db_review


@router.post("/{place_id}/claim")
def claim_place_smartplace(place_id: int, db: Session = Depends(get_db)):
    """
    SmartPlace: Байгууллагын баталгаажсан хөх тэмдэг олгох
    """
    place = db.query(Place).filter(Place.id == place_id).first()
    if not place:
        raise HTTPException(status_code=404, detail="Газар олдсонгүй")

    place.is_verified = True
    db.commit()
    return {"success": True, "message": "Байгууллагын профайл амжилттай баталгаажлаа!"}


@router.get("/{place_id}/menu", response_model=List[PlaceMenuItemResponse])
def get_place_menu(place_id: int, db: Session = Depends(get_db)):
    """
    Газрын 4 хэлтэй дижитал QR цэсийг авах
    """
    place = db.query(Place).filter(Place.id == place_id).first()
    if not place:
        raise HTTPException(status_code=404, detail="Газар олдсонгүй")
    items = (
        db.query(PlaceMenuItem)
        .filter(PlaceMenuItem.place_id == place_id)
        .order_by(PlaceMenuItem.is_popular.desc(), PlaceMenuItem.id.asc())
        .all()
    )
    return items


@router.post("/{place_id}/menu", response_model=PlaceMenuItemResponse)
def add_place_menu_item(place_id: int, item_in: PlaceMenuItemCreate, db: Session = Depends(get_db)):
    """
    4 хэлтэй цэсэнд шинэ хоол / ундаа / үйлчилгээ нэмэх
    """
    place = db.query(Place).filter(Place.id == place_id).first()
    if not place:
        raise HTTPException(status_code=404, detail="Газар олдсонгүй")

    new_item = PlaceMenuItem(
        place_id=place_id,
        category=item_in.category or "Онцлох",
        name_mn=item_in.name_mn,
        name_en=item_in.name_en,
        name_ko=item_in.name_ko,
        name_ja=item_in.name_ja,
        description_mn=item_in.description_mn,
        description_en=item_in.description_en,
        description_ko=item_in.description_ko,
        description_ja=item_in.description_ja,
        price_mnt=item_in.price_mnt,
        image_url=item_in.image_url,
        is_popular=bool(item_in.is_popular),
        is_available=True if item_in.is_available is None else item_in.is_available,
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


@router.delete("/{place_id}/menu/{item_id}")
def delete_place_menu_item(place_id: int, item_id: int, db: Session = Depends(get_db)):
    item = (
        db.query(PlaceMenuItem)
        .filter(PlaceMenuItem.place_id == place_id, PlaceMenuItem.id == item_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Цэсний бүтээгдэхүүн олдсонгүй")
    db.delete(item)
    db.commit()
    return {"success": True}
