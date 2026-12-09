from typing import List
import threading
import time
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db, SessionLocal
from app.db.models import Article, User, SearchTrend, BlogPost
from app.core.mn_search import score_mn_query
from app.schemas.schemas import ArticleResponse, ArticleCreate
from app.api.v1.users import get_current_user

router = APIRouter()

from app.services.ai_news_bot import (
    publish_auto_news,
    ensure_fresh_news_every_3_days,
    get_ai_news_schedule_status,
    cleanup_stale_or_untranslated_ai_articles,
    refresh_all_ai_news,
)

_last_auto_check_ts = 0.0


def _background_3day_refresh():
    db = SessionLocal()
    try:
        ensure_fresh_news_every_3_days(db, interval_days=3)
    except Exception as e:
        print("Background 3-day news check notice:", e)
    finally:
        db.close()


@router.get("", response_model=List[ArticleResponse])
@router.get("/", response_model=List[ArticleResponse])
def get_articles(skip: int = 0, limit: int = 20, db: Session = Depends(get_db)):
    """
    Бүх мэдээг хамгийн шинээс нь хуудаслаж татах
    """
    global _last_auto_check_ts
    now_ts = time.time()
    if now_ts - _last_auto_check_ts > 3600:
        _last_auto_check_ts = now_ts
        threading.Thread(target=_background_3day_refresh, daemon=True).start()

    articles = (
        db.query(Article)
        .order_by(Article.created_at.desc(), Article.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return articles


@router.get("/ai-schedule-status")
def read_ai_schedule_status(db: Session = Depends(get_db)):
    """
    3 хоног тутмын AI мэдээний хуваарь болон зурагжуулалтын төлөв
    """
    return get_ai_news_schedule_status(db, interval_days=3)

@router.post("/ai-auto-publish")
def trigger_ai_news_publisher(
    count_per_topic: int = 3,
    db: Session = Depends(get_db)
):
    """
    🤖 AI Автомат Сэтгүүлч: 24/7 дэлхийн болон технологийн шинэ мэдээ татаж нийтлэх
    """
    cleaned = cleanup_stale_or_untranslated_ai_articles(db)
    result = publish_auto_news(db, items_per_topic=count_per_topic)
    result["cleaned_stale"] = cleaned
    return result


@router.post("/ai-refresh-all")
def trigger_ai_news_refresh_all(
    count_per_topic: int = 3,
    db: Session = Depends(get_db)
):
    """
    🤖 AI Мэдээ Бүрэн Шинэчлэх: Хуучин англи/демо мэдээг цэвэрлэж 4 чиглэлээр шинэ монгол мэдээ татах
    """
    return refresh_all_ai_news(db, items_per_topic=count_per_topic)

@router.post("", response_model=ArticleResponse)
@router.post("/", response_model=ArticleResponse)
def create_article(
    article: ArticleCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Шинэ мэдээ оруулах (Зөвхөн админ)
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403, 
            detail="Зөвхөн админ мэдээ нийтлэх боломжтой."
        )
    db_article = Article(
        title=article.title,
        content=article.content,
        image_url=article.image_url,
        category_id=article.category_id,
        author_id=current_user.id
    )
    db.add(db_article)
    db.commit()
    db.refresh(db_article)
    return db_article

@router.get("/search", response_model=List[ArticleResponse])
def search_articles(q: str, skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    """
    Мэдээ хайх болон Тренд тоолох (Кирилл + Латин)
    """
    if q.strip():
        keyword = q.strip().lower()
        trend = db.query(SearchTrend).filter(SearchTrend.keyword == keyword).first()
        if trend:
            trend.search_count += 1
        else:
            trend = SearchTrend(keyword=keyword, search_count=1)
            db.add(trend)
        db.commit()

    candidates = (
        db.query(Article)
        .order_by(Article.created_at.desc(), Article.id.desc())
        .all()
    )
    if not q.strip():
        return candidates[skip : skip + limit]

    scored = []
    for a in candidates:
        s = score_mn_query(
            [a.title, a.category.name if a.category else ""],
            [a.content, a.author.username if a.author else ""],
            q,
        )
        if s > 0:
            scored.append((s, a.id, a))

    scored.sort(key=lambda tup: (tup[0], tup[1]), reverse=True)
    matched = [tup[2] for tup in scored]
    return matched[skip : skip + limit]

@router.get("/trending")
def get_trending_searches(db: Session = Depends(get_db)):
    """
    Тренд хайлтуудыг буцаах
    """
    trends = db.query(SearchTrend).order_by(SearchTrend.search_count.desc()).limit(10).all()
    return trends

@router.post("/reset-mock-views")
def reset_mock_views(db: Session = Depends(get_db)):
    """
    Хуучин mock үзэлтийн тоонуудыг тэглэж бодит тоолуурыг цэврээр эхлүүлэх
    """
    art_count = db.query(Article).update({Article.views: 0}, synchronize_session=False)
    bp_count = (
        db.query(BlogPost)
        .filter(BlogPost.views >= 500)
        .update({BlogPost.views: 0}, synchronize_session=False)
    )
    db.commit()
    return {"success": True, "articles_reset": art_count, "legacy_blog_posts_reset": bp_count}

@router.get("/{article_id}", response_model=ArticleResponse)
def get_article(article_id: int, db: Session = Depends(get_db)):
    """
    Нэг мэдээг дэлгэрэнгүй унших
    """
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Мэдээ олдсонгүй")
    return article

@router.post("/{article_id}/view")
def track_article_view(article_id: int, db: Session = Depends(get_db)):
    """
    Мэдээний бодит үзэлтийг (real-time view) бүртгэх
    """
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Мэдээ олдсонгүй")
    article.views = (article.views or 0) + 1
    db.commit()
    db.refresh(article)
    return {"id": article.id, "views": article.views}
