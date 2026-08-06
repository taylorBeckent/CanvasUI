from datetime import datetime

from pydantic import BaseModel


class ArticleCreate(BaseModel):
    title: str
    content: str
    summary: str | None = None
    cover_image: str | None = None
    tags: str | None = None
    is_published: bool = False


class ArticleUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    summary: str | None = None
    cover_image: str | None = None
    tags: str | None = None
    is_published: bool | None = None


class ArticleResponse(BaseModel):
    id: int
    title: str
    content: str
    summary: str | None
    cover_image: str | None
    tags: str | None
    is_published: bool
    author_id: int
    author_name: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ArticleListItem(BaseModel):
    id: int
    title: str
    summary: str | None
    cover_image: str | None
    tags: str | None
    is_published: bool
    author_name: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedArticles(BaseModel):
    items: list[ArticleListItem]
    total: int
    page: int
    page_size: int
