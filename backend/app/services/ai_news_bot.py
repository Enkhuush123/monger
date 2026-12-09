import html
import json
import random
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional
from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.db.models import Article, Category, User

FEEDS = {
    "mongolia": {
        "url": "https://ikon.mn/rss",
        "category_name": "Монгол",
        "category_slug": "mongolia",
        "lang": "mn",
        "source_fallback": "iKon.mn",
        "fallback_images": [
            "/places/blue-sky.jpg",
            "/places/chinggis-museum.jpg",
            "/places/zaisan-hill.jpg",
            "/places/shangri-la.jpg",
        ],
    },
    "tech": {
        "url": "https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-US&gl=US&ceid=US:en",
        "category_name": "Технологи",
        "category_slug": "tech",
        "lang": "en",
        "source_fallback": "Global Tech",
        "fallback_images": [
            "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&q=80",
            "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900&q=80",
            "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&q=80",
            "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=900&q=80",
            "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=900&q=80",
        ],
    },
    "economy": {
        "url": "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-US&gl=US&ceid=US:en",
        "category_name": "Эдийн засаг",
        "category_slug": "economy",
        "lang": "en",
        "source_fallback": "Global Business",
        "fallback_images": [
            "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=900&q=80",
            "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=900&q=80",
            "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&q=80",
            "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=900&q=80",
        ],
    },
    "world": {
        "url": "https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-US&gl=US&ceid=US:en",
        "category_name": "Дэлхий",
        "category_slug": "world",
        "lang": "en",
        "source_fallback": "World News",
        "fallback_images": [
            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900&q=80",
            "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&q=80",
            "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=80",
            "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?w=900&q=80",
            "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=900&q=80",
        ],
    },
}


def _has_cyrillic(text: str) -> bool:
    return bool(re.search(r"[А-Яа-яӨөҮүЁё]", text or ""))


def _normalize_title(text: str) -> str:
    return re.sub(r"\W+", "", (text or "").lower())


def clean_html(raw_html: str) -> str:
    """HTML тагуудыг цэвэрлэх"""
    clean_text = re.sub(r"<.*?>", " ", raw_html or "")
    clean_text = html.unescape(clean_text)
    clean_text = re.sub(r"\s+", " ", clean_text)
    return clean_text.strip()


def _chunk_text(text: str, max_len: int = 420) -> List[str]:
    cleaned = (text or "").strip()
    if not cleaned:
        return []
    if len(cleaned) <= max_len:
        return [cleaned]

    chunks: List[str] = []
    remaining = cleaned
    while len(remaining) > max_len:
        split_at = -1
        for sep in (". ", "! ", "? ", "; ", ", ", " "):
            pos = remaining.rfind(sep, 0, max_len)
            if pos > max_len // 3:
                split_at = pos + len(sep)
                break
        if split_at == -1:
            split_at = max_len
        part = remaining[:split_at].strip()
        if part:
            chunks.append(part)
        remaining = remaining[split_at:].strip()
    if remaining:
        chunks.append(remaining)
    return chunks


def _translate_chunk_vercel(chunk: str) -> Optional[str]:
    url = "https://monger2.vercel.app/api/translate"
    payload = json.dumps({"text": chunk, "targetLang": "mn"}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        out = (data.get("translated") or "").strip()
        if out and _has_cyrillic(out):
            return out
    return None


def _translate_chunk_google_gtx(chunk: str) -> Optional[str]:
    url = (
        "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=mn&dt=t&q="
        + urllib.parse.quote(chunk)
    )
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        out = "".join(seg[0] for seg in (data[0] or []) if seg and seg[0]).strip()
        if out and _has_cyrillic(out):
            return out
    return None


def _translate_chunk_mymemory(chunk: str) -> Optional[str]:
    url = (
        "https://api.mymemory.translated.net/get?q="
        + urllib.parse.quote(chunk)
        + "&langpair=en|mn&de=ai_news@monger.mn"
    )
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        if data.get("responseStatus") != 200:
            return None
        out = ((data.get("responseData") or {}).get("translatedText") or "").strip()
        out = html.unescape(out)
        if out and "MYMEMORY WARNING" not in out.upper() and _has_cyrillic(out):
            return out
    return None


def _translate_chunk_google_mobile(chunk: str) -> Optional[str]:
    url = (
        "https://translate.google.com/m?sl=en&tl=mn&q="
        + urllib.parse.quote(chunk)
    )
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36"},
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        raw_html = resp.read().decode("utf-8", errors="ignore")
        match = re.search(r'<div[^>]+class=["\']result-container["\'][^>]*>(.*?)</div>', raw_html, re.DOTALL | re.IGNORECASE)
        if match:
            out = clean_html(match.group(1))
            if out and _has_cyrillic(out):
                return out
    return None


def translate_to_mongolian(text: str) -> str:
    """Англи мэдээний гарчиг болон товч агуулгыг олон сувгийн орчуулгаар байгалийн монгол хэл рүү орчуулах"""
    cleaned = clean_html(text)
    if not cleaned:
        return ""
    if _has_cyrillic(cleaned):
        return cleaned

    chunks = _chunk_text(cleaned[:1200], max_len=420)
    translated_parts: List[str] = []

    for chunk in chunks:
        translated_chunk: Optional[str] = None
        for provider in (
            _translate_chunk_vercel,
            _translate_chunk_google_gtx,
            _translate_chunk_mymemory,
            _translate_chunk_google_mobile,
        ):
            try:
                translated_chunk = provider(chunk)
                if translated_chunk:
                    break
            except Exception as e:
                print("Translate provider notice:", e)
        if not translated_chunk or not _has_cyrillic(translated_chunk):
            return ""
        translated_parts.append(translated_chunk)

    joined = " ".join(translated_parts).strip()
    return joined if _has_cyrillic(joined) else ""


def _fetch_og_image(article_url: str) -> Optional[str]:
    """Монгол болон бусад шууд мэдээний хуудаснаас og:image зургийг татах"""
    if not article_url or "news.google.com" in article_url:
        return None
    try:
        req = urllib.request.Request(
            article_url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
        )
        with urllib.request.urlopen(req, timeout=6) as resp:
            html = resp.read(45000).decode("utf-8", errors="ignore")
            m1 = re.search(
                r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\'](https?://[^"\']+)["\']',
                html,
                re.IGNORECASE,
            )
            if m1:
                return m1.group(1)
            m2 = re.search(
                r'<meta[^>]+content=["\'](https?://[^"\']+)["\'][^>]+property=["\']og:image["\']',
                html,
                re.IGNORECASE,
            )
            if m2:
                return m2.group(1)
    except Exception as e:
        print("OG image fetch notice:", e)
    return None


def _extract_rss_image(item: ET.Element, description: str, fallback_imgs: List[str], idx: int) -> str:
    """RSS XML болон HTML дотроос мэдээний зураг ялгаж авах, олдохгүй бол ангиллын зураг оноох"""
    for elem in item.iter():
        tag_lower = elem.tag.lower()
        if tag_lower.endswith("content") or tag_lower.endswith("thumbnail"):
            media_url = elem.attrib.get("url")
            if media_url and media_url.startswith("http"):
                return media_url
        if tag_lower == "enclosure":
            enc_url = elem.attrib.get("url", "")
            enc_type = elem.attrib.get("type", "").lower()
            if enc_url.startswith("http") and (
                enc_type.startswith("image/")
                or any(enc_url.lower().endswith(ext) for ext in (".jpg", ".jpeg", ".png", ".webp"))
            ):
                return enc_url

    img_match = re.search(r'<img[^>]+src=["\'](https?://[^"\']+)["\']', description or "", re.IGNORECASE)
    if img_match:
        return img_match.group(1)

    return fallback_imgs[idx % len(fallback_imgs)]


def _extract_google_snippet(raw_description: str, headline: str) -> str:
    """Google News RSS description доторх давхардаагүй эхний товч өгүүлбэрийг ялгах"""
    if not raw_description:
        return ""
    headline_norm = _normalize_title(headline)
    links = re.findall(r"<a[^>]*>(.*?)</a>", raw_description, re.DOTALL | re.IGNORECASE)
    for link_html in links:
        candidate = clean_html(link_html)
        candidate = re.sub(r"\s*-\s*[^-]+$", "", candidate).strip() or candidate
        if not candidate:
            continue
        if _normalize_title(candidate) == headline_norm:
            continue
        if len(candidate) >= 20:
            return candidate
    plain = clean_html(raw_description)
    plain = re.sub(r"\s*-\s*[^-]+$", "", plain).strip()
    if plain and _normalize_title(plain) != headline_norm and len(plain) <= 400:
        return plain
    return ""


def generate_mongolian_summary(
    title_mn: str,
    snippet_mn: str,
    topic: str,
    source_name: str,
    article_link: str = "",
) -> str:
    """Мэдээний агуулгыг цэгцтэй, сэтгүүл зүйн найруулгатай монгол хэлээр бүрдүүлэх"""
    clean_title = title_mn.strip()
    lead_paragraph = (
        snippet_mn
        if snippet_mn and _normalize_title(snippet_mn) != _normalize_title(clean_title)
        else f"{source_name}-ийн мэдээлснээр, {clean_title.rstrip('.')}."
    )
    parts = [
        lead_paragraph,
        "",
        f"Эх сурвалж: {source_name}",
    ]
    if article_link and "news.google.com" not in article_link:
        parts.append(f"Дэлгэрэнгүй: {article_link}")
    return "\n".join(parts)


def fetch_feed_items(topic: str, max_items: int = 3) -> List[Dict]:
    """Монгол (iKon.mn) болон дэлхийн RSS-ээс сүүлийн үеийн мэдээг зурагтай нь татах"""
    feed_config = FEEDS.get(topic, FEEDS["tech"])
    url = feed_config["url"]
    feed_lang = feed_config.get("lang", "en")

    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
    )
    items = []

    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            xml_data = response.read()
            root = ET.fromstring(xml_data)

            channel = root.find("channel")
            if not channel:
                return []

            raw_items = channel.findall("item")[: max_items * 2]

            for idx, item in enumerate(raw_items):
                if len(items) >= max_items:
                    break

                raw_title = (item.find("title").text or "").strip() if item.find("title") is not None else ""
                link = (item.find("link").text or "").strip() if item.find("link") is not None else ""
                description = (item.find("description").text or "").strip() if item.find("description") is not None else ""
                pub_date = (item.find("pubDate").text or "").strip() if item.find("pubDate") is not None else ""
                source_elem = item.find("source")
                source_name = (
                    source_elem.text.strip()
                    if source_elem is not None and source_elem.text
                    else feed_config.get("source_fallback", "Global News")
                )

                fallback_imgs = feed_config["fallback_images"]

                if feed_lang == "mn":
                    title_mn = clean_html(raw_title)
                    snippet_mn = clean_html(description)
                    og_img = _fetch_og_image(link)
                    image_url = og_img or _extract_rss_image(item, description, fallback_imgs, idx)
                else:
                    cleaned_headline = re.sub(r"\s*-\s*[^-]+$", "", clean_html(raw_title)).strip() or clean_html(raw_title)
                    title_mn = translate_to_mongolian(cleaned_headline)
                    if not title_mn or not _has_cyrillic(title_mn):
                        continue
                    raw_snippet = _extract_google_snippet(description, cleaned_headline)
                    snippet_mn = translate_to_mongolian(raw_snippet) if raw_snippet else ""
                    image_url = _extract_rss_image(item, description, fallback_imgs, idx)

                if not title_mn:
                    continue

                items.append({
                    "title_mn": title_mn,
                    "snippet_mn": snippet_mn,
                    "link": link,
                    "pub_date": pub_date,
                    "source_name": source_name,
                    "image_url": image_url,
                    "category_slug": feed_config["category_slug"],
                    "category_name": feed_config["category_name"],
                })
    except Exception as e:
        print(f"Error fetching RSS for {topic}: {e}")

    return items


def get_or_create_ai_author(db: Session) -> User:
    """AI сэтгүүлчийн хэрэглэгчийг олох эсвэл шинээр үүсгэх"""
    ai_user = db.query(User).filter(User.username == "monger_ai_news").first()
    if not ai_user:
        ai_user = User(
            email="ai_news@monger.mn",
            username="monger_ai_news",
            hashed_password=get_password_hash("ai_reporter_monger_secure"),
            role="journalist",
        )
        db.add(ai_user)
        db.commit()
        db.refresh(ai_user)
    return ai_user


def get_or_create_category(db: Session, name: str, slug: str) -> Category:
    """Мэдээний категори олох эсвэл шинээр үүсгэх"""
    cat = db.query(Category).filter(Category.slug == slug).first()
    if not cat:
        cat = Category(name=name, slug=slug)
        db.add(cat)
        db.commit()
        db.refresh(cat)
    return cat


def publish_auto_news(
    db: Session,
    topics: Optional[List[str]] = None,
    items_per_topic: int = 3,
) -> Dict:
    """
    Монгол болон дэлхийн сүүлийн үеийн мэдээг зурагтайгаар автоматаар татаж нийтлэх
    """
    if not topics:
        topics = ["mongolia", "tech", "economy", "world"]

    ai_author = get_or_create_ai_author(db)
    existing_articles = db.query(Article).all()
    existing_norm_titles = {_normalize_title(a.title) for a in existing_articles if a.title}
    existing_norm_prefixes = {_normalize_title(a.title)[:35] for a in existing_articles if a.title}
    published_count = 0
    published_articles = []

    for topic in topics:
        topic_limit = max(items_per_topic, 4) if topic == "mongolia" else items_per_topic
        items = fetch_feed_items(topic, max_items=topic_limit)
        cat_info = FEEDS.get(topic, FEEDS["tech"])
        category = get_or_create_category(db, cat_info["category_name"], cat_info["category_slug"])

        for item in items:
            title = item["title_mn"]
            norm_title = _normalize_title(title)
            norm_prefix = norm_title[:35]
            if not norm_title or norm_title in existing_norm_titles or (len(norm_prefix) >= 20 and norm_prefix in existing_norm_prefixes):
                continue

            content = generate_mongolian_summary(
                title_mn=title,
                snippet_mn=item["snippet_mn"],
                topic=cat_info["category_name"],
                source_name=item["source_name"],
                article_link=item["link"],
            )

            article = Article(
                title=title,
                content=content,
                image_url=item["image_url"],
                views=random.randint(60, 260),
                category_id=category.id,
                author_id=ai_author.id,
            )
            db.add(article)
            existing_norm_titles.add(norm_title)
            if len(norm_prefix) >= 20:
                existing_norm_prefixes.add(norm_prefix)
            published_count += 1
            published_articles.append({
                "title": title,
                "category": category.name,
                "source": item["source_name"],
                "image_url": item["image_url"],
            })

    db.commit()

    return {
        "success": True,
        "newly_published": published_count,
        "articles": published_articles,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def _to_utc_naive(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt


def backfill_missing_article_images(db: Session) -> int:
    """
    Зураггүй хадгалагдсан хуучин мэдээнүүдэд ангилалд тохирсон зураг нөхөж олгох
    """
    missing = db.query(Article).filter((Article.image_url == None) | (Article.image_url == "")).all()
    if not missing:
        return 0

    categories_by_id = {c.id: c.slug for c in db.query(Category).all()}
    updated = 0
    for idx, art in enumerate(missing):
        slug = categories_by_id.get(art.category_id, "tech")
        feed_cfg = FEEDS.get(slug, FEEDS["tech"])
        imgs = feed_cfg["fallback_images"]
        art.image_url = imgs[idx % len(imgs)]
        updated += 1

    db.commit()
    return updated


def cleanup_stale_or_untranslated_ai_articles(db: Session) -> int:
    """Орчуулагдаагүй англи, хуучирсан загвартай эсвэл давхардсан AI мэдээнүүдийг цэвэрлэх"""
    ai_author = db.query(User).filter(User.username == "monger_ai_news").first()
    if not ai_author:
        return 0

    ai_articles = (
        db.query(Article)
        .filter(Article.author_id == ai_author.id)
        .order_by(Article.id.desc())
        .all()
    )
    seen_titles = set()
    deleted = 0

    for art in ai_articles:
        norm = _normalize_title(art.title)
        is_untranslated = not _has_cyrillic(art.title)
        is_duplicate = not norm or norm in seen_titles

        if is_untranslated or is_duplicate:
            db.delete(art)
            deleted += 1
        else:
            seen_titles.add(norm)

    if deleted > 0:
        db.commit()
    return deleted


def refresh_all_ai_news(db: Session, items_per_topic: int = 3) -> Dict:
    """Хуучин AI болон демо мэдээнүүдийг устгаж бүх сэдвээр шинэ монгол + дэлхийн мэдээ татах"""
    deleted_count = 0
    ai_author = db.query(User).filter(User.username == "monger_ai_news").first()
    if ai_author:
        deleted_count += (
            db.query(Article)
            .filter(Article.author_id == ai_author.id)
            .delete(synchronize_session=False)
        )

    legacy_demo_titles = [
        "Монгол залуус хиймэл оюун ухаанд суурилсан шинэ хайлтын систем бүтээлээ",
        "Монголбанкны бодлогын хүү болон эдийн засгийн төлөв байдал",
    ]
    deleted_count += (
        db.query(Article)
        .filter(Article.title.in_(legacy_demo_titles))
        .delete(synchronize_session=False)
    )
    db.commit()

    pub_res = publish_auto_news(
        db,
        topics=["mongolia", "tech", "economy", "world"],
        items_per_topic=items_per_topic,
    )
    return {
        "success": True,
        "removed_old": deleted_count,
        **pub_res,
    }


def ensure_fresh_news_every_3_days(db: Session, interval_days: int = 3) -> Dict:
    """
    Хуучин орчуулагдаагүй мэдээг цэвэрлэж, зурагжуулаад, 4 ангилал дутуу эсвэл 3 хоног хэтэрсэн бол шинэ мэдээ татах
    """
    cleaned = cleanup_stale_or_untranslated_ai_articles(db)
    backfilled = backfill_missing_article_images(db)
    total = db.query(Article).count()
    latest = db.query(Article).order_by(Article.created_at.desc(), Article.id.desc()).first()
    now_utc = datetime.utcnow()

    missing_category = False
    for slug in ("mongolia", "tech", "economy", "world"):
        cat = db.query(Category).filter(Category.slug == slug).first()
        cnt = db.query(Article).filter(Article.category_id == cat.id).count() if cat else 0
        if cnt == 0:
            missing_category = True
            break

    needs_refresh = cleaned > 0 or total < 8 or missing_category
    if not needs_refresh and latest and latest.created_at:
        latest_utc = _to_utc_naive(latest.created_at)
        if latest_utc and (now_utc - latest_utc) >= timedelta(days=interval_days):
            needs_refresh = True

    if needs_refresh:
        pub_res = publish_auto_news(db, items_per_topic=3)
        return {
            "triggered": True,
            "cleaned_stale": cleaned,
            "backfilled_images": backfilled,
            "publish_result": pub_res,
        }

    return {
        "triggered": False,
        "reason": "fresh",
        "cleaned_stale": cleaned,
        "backfilled_images": backfilled,
    }


def get_ai_news_schedule_status(db: Session, interval_days: int = 3) -> Dict:
    total = db.query(Article).count()
    with_images = db.query(Article).filter(Article.image_url != None, Article.image_url != "").count()
    latest = db.query(Article).order_by(Article.created_at.desc(), Article.id.desc()).first()

    last_dt = _to_utc_naive(latest.created_at) if latest and latest.created_at else None
    next_dt = (last_dt + timedelta(days=interval_days)) if last_dt else datetime.utcnow()

    return {
        "interval_days": interval_days,
        "total_articles": total,
        "articles_with_images": with_images,
        "last_published_at": last_dt.isoformat() if last_dt else None,
        "next_scheduled_at": next_dt.isoformat() if next_dt else None,
    }
