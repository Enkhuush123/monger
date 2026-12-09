from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Blog, BlogPost, BlogComment, User
from app.core.mn_search import matches_mn_query
from app.schemas.schemas import (
    BlogResponse,
    BlogCreate,
    BlogPostResponse,
    BlogPostCreate,
    BlogCommentCreate,
    BlogCommentResponse,
)
from app.api.v1.users import get_current_user

router = APIRouter()

@router.post("", response_model=BlogResponse)
@router.post("/", response_model=BlogResponse)
def create_blog(
    blog: BlogCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Хэрэглэгч блогтой эсэхийг шалгах
    existing_blog = db.query(Blog).filter(Blog.user_id == current_user.id).first()
    if existing_blog:
        raise HTTPException(status_code=400, detail="Та аль хэдийн блог нээсэн байна.")
        
    db_blog = Blog(
        title=blog.title,
        description=blog.description,
        user_id=current_user.id
    )
    db.add(db_blog)
    db.commit()
    db.refresh(db_blog)
    return db_blog


@router.put("", response_model=BlogResponse)
@router.put("/", response_model=BlogResponse)
def update_blog(
    blog: BlogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_blog = db.query(Blog).filter(Blog.user_id == current_user.id).first()
    if not existing_blog:
        raise HTTPException(status_code=404, detail="Блог олдсонгүй.")
    existing_blog.title = blog.title
    existing_blog.description = blog.description
    db.commit()
    db.refresh(existing_blog)
    return existing_blog

@router.get("/all/posts")
def get_all_blog_posts(
    skip: int = 0,
    limit: int = 10,
    q: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """
    Нүүр хуудсанд зориулж бүх блог нийтлэлүүдийг (эзэмшигчийн мэдээлэлтэй) авах
    """
    posts = db.query(BlogPost, Blog, User)\
        .join(Blog, BlogPost.blog_id == Blog.id)\
        .join(User, Blog.user_id == User.id)\
        .order_by(BlogPost.created_at.desc())\
        .all()
        
    result = []
    for post, blog, user in posts:
        if q and q.strip() and not matches_mn_query(
            [post.title, post.content, blog.title, blog.description, user.username],
            q,
        ):
            continue
        result.append({
            "id": post.id,
            "title": post.title,
            "content": post.content,
            "image_url": post.image_url,
            "views": post.views or 0,
            "likes": post.likes or 0,
            "created_at": post.created_at,
            "blog_title": blog.title,
            "blog_description": blog.description or "",
            "username": user.username
        })
    return result[skip : skip + limit]

@router.post("/posts", response_model=BlogPostResponse)
@router.post("/posts/", response_model=BlogPostResponse)
def create_blog_post(
    post: BlogPostCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    blog = db.query(Blog).filter(Blog.user_id == current_user.id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Та эхлээд блог нээх шаардлагатай.")
        
    db_post = BlogPost(
        title=post.title,
        content=post.content,
        image_url=post.image_url,
        views=0,
        likes=0,
        blog_id=blog.id
    )
    db.add(db_post)
    db.commit()
    db.refresh(db_post)
    return db_post

@router.post("/posts/{post_id}/view")
def track_blog_post_view(post_id: int, db: Session = Depends(get_db)):
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Нийтлэл олдсонгүй")
    post.views = (post.views or 0) + 1
    db.commit()
    db.refresh(post)
    return {"id": post.id, "views": post.views}

@router.post("/posts/{post_id}/like")
def track_blog_post_like(post_id: int, db: Session = Depends(get_db)):
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Нийтлэл олдсонгүй")
    post.likes = (post.likes or 0) + 1
    db.commit()
    db.refresh(post)
    return {"id": post.id, "likes": post.likes}

@router.get("/posts/{post_id}/comments", response_model=List[BlogCommentResponse])
def get_blog_post_comments(post_id: int, db: Session = Depends(get_db)):
    return (
        db.query(BlogComment)
        .filter(BlogComment.post_id == post_id)
        .order_by(BlogComment.created_at.desc())
        .all()
    )

@router.post("/posts/{post_id}/comments", response_model=BlogCommentResponse)
def create_blog_post_comment(
    post_id: int,
    comment: BlogCommentCreate,
    db: Session = Depends(get_db),
):
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Нийтлэл олдсонгүй")
    cleaned_content = (comment.content or "").strip()
    if not cleaned_content:
        raise HTTPException(status_code=400, detail="Сэтгэгдэл хоосон байж болохгүй.")
    db_comment = BlogComment(
        post_id=post_id,
        author_name=(comment.author_name or "").strip() or "Зочин",
        content=cleaned_content,
    )
    db.add(db_comment)
    db.commit()
    db.refresh(db_comment)
    return db_comment

@router.post("/{username}/follow")
def follow_blog(username: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="Хэрэглэгч олдсонгүй")
    blog = db.query(Blog).filter(Blog.user_id == user.id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Блог олдсонгүй")
    blog.followers = (blog.followers or 0) + 1
    db.commit()
    db.refresh(blog)
    return {"username": username, "followers": blog.followers}

@router.get("/{username}", response_model=BlogResponse)
def get_blog_by_username(username: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="Хэрэглэгч олдсонгүй")
        
    blog = db.query(Blog).filter(Blog.user_id == user.id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Блог олдсонгүй")
    return blog

@router.get("/{username}/posts", response_model=List[BlogPostResponse])
def get_blog_posts(username: str, skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="Хэрэглэгч олдсонгүй")
        
    blog = db.query(Blog).filter(Blog.user_id == user.id).first()
    if not blog:
        return []
        
    posts = db.query(BlogPost).filter(BlogPost.blog_id == blog.id).order_by(BlogPost.created_at.desc()).offset(skip).limit(limit).all()
    return posts
