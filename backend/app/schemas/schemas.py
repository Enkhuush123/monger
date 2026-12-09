from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

# Shared properties
class UserBase(BaseModel):
    email: EmailStr
    username: str

# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str

# Properties to receive via API on update
class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    password: Optional[str] = None

# Properties to return via API
class UserResponse(UserBase):
    id: int
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: Optional[int] = None
    role: Optional[str] = None

# Category Schemas
class CategoryBase(BaseModel):
    name: str
    slug: str

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: int

    class Config:
        from_attributes = True

# Article Schemas
class ArticleBase(BaseModel):
    title: str
    content: str
    image_url: Optional[str] = None
    category_id: int

class ArticleCreate(ArticleBase):
    pass

class ArticleResponse(ArticleBase):
    id: int
    views: int
    author_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    category: CategoryResponse
    author: UserResponse

    class Config:
        from_attributes = True

# Blog Schemas
class BlogBase(BaseModel):
    title: str
    description: Optional[str] = None

class BlogCreate(BlogBase):
    pass

class BlogResponse(BlogBase):
    id: int
    user_id: int
    followers: int = 0
    created_at: datetime
    owner: UserResponse

    class Config:
        from_attributes = True

# BlogPost Schemas
class BlogPostBase(BaseModel):
    title: str
    content: str
    image_url: Optional[str] = None

class BlogPostCreate(BlogPostBase):
    pass

class BlogPostResponse(BlogPostBase):
    id: int
    views: int = 0
    likes: int = 0
    blog_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class BlogCommentCreate(BaseModel):
    author_name: Optional[str] = None
    content: str


class BlogCommentResponse(BaseModel):
    id: int
    post_id: int
    author_name: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

# SearchTrend Schema
class SearchTrendResponse(BaseModel):
    id: int
    keyword: str
    search_count: int

    class Config:
        from_attributes = True


# AdCampaign Schemas
class AdCampaignBase(BaseModel):
    title: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    target_url: str
    ad_type: str = "home_banner"
    target_keyword: Optional[str] = None
    days: int = 1
    contact_phone: Optional[str] = None

class AdCampaignCreate(AdCampaignBase):
    pass

class AdCampaignResponse(AdCampaignBase):
    id: int
    price_paid: int
    status: str
    clicks: int
    impressions: int
    created_at: datetime
    expires_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Place & Review Schemas (Monger Place)
class PlaceReviewBase(BaseModel):
    rating: int
    comment: str
    author_name: str

class PlaceReviewCreate(PlaceReviewBase):
    pass

class PlaceReviewResponse(PlaceReviewBase):
    id: int
    place_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PlaceMenuItemBase(BaseModel):
    category: Optional[str] = "Онцлох"
    name_mn: str
    name_en: Optional[str] = None
    name_ko: Optional[str] = None
    name_ja: Optional[str] = None
    description_mn: Optional[str] = None
    description_en: Optional[str] = None
    description_ko: Optional[str] = None
    description_ja: Optional[str] = None
    price_mnt: int
    image_url: Optional[str] = None
    is_popular: Optional[bool] = False
    is_available: Optional[bool] = True

class PlaceMenuItemCreate(PlaceMenuItemBase):
    pass

class PlaceMenuItemResponse(PlaceMenuItemBase):
    id: int
    place_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PlaceBase(BaseModel):
    name: str
    name_en: Optional[str] = None
    category: str
    description: Optional[str] = None
    description_en: Optional[str] = None
    address: str
    phone: Optional[str] = None
    working_hours: Optional[str] = "10:00 - 22:00"
    image_url: Optional[str] = None
    price_level: Optional[str] = "₮₮"
    latitude: Optional[float] = 47.9188
    longitude: Optional[float] = 106.9176

class PlaceCreate(PlaceBase):
    pass

class PlaceResponse(PlaceBase):
    id: int
    rating: float
    review_count: int
    is_verified: bool
    is_featured: bool
    subscription_tier: Optional[str] = "free"
    created_at: datetime
    reviews: Optional[list[PlaceReviewResponse]] = []
    menu_items: Optional[list[PlaceMenuItemResponse]] = []

    class Config:
        from_attributes = True


class SubscriptionOrderCreate(BaseModel):
    place_id: Optional[int] = None
    business_name: str
    contact_phone: str
    plan: str = "pro"
    months: int = 1


class SubscriptionOrderResponse(BaseModel):
    id: int
    place_id: Optional[int] = None
    business_name: str
    contact_phone: str
    plan: str
    months: int
    amount_mnt: int
    status: str
    payment_ref: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
