from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_admin
from app.db.session import get_db
from app.models.models import Article, User
from app.schemas.article import (
    ArticleCreate,
    ArticleListItem,
    ArticleResponse,
    ArticleUpdate,
    PaginatedArticles,
)

router = APIRouter(prefix="/api/articles", tags=["articles"])


def _to_response(article: Article) -> ArticleResponse:
    return ArticleResponse(
        id=article.id,
        title=article.title,
        content=article.content,
        summary=article.summary,
        cover_image=article.cover_image,
        tags=article.tags,
        is_published=article.is_published,
        author_id=article.author_id,
        author_name=article.author.username if article.author else None,
        created_at=article.created_at,
        updated_at=article.updated_at,
    )


def _to_list_item(article: Article) -> ArticleListItem:
    return ArticleListItem(
        id=article.id,
        title=article.title,
        summary=article.summary,
        cover_image=article.cover_image,
        tags=article.tags,
        is_published=article.is_published,
        author_name=article.author.username if article.author else None,
        created_at=article.created_at,
    )


@router.get("", response_model=PaginatedArticles)
def list_articles(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    tag: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Article).filter(Article.is_published == True)
    if tag:
        query = query.filter(Article.tags.contains(tag))
    total = query.count()
    items = (
        query.order_by(Article.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return PaginatedArticles(
        items=[_to_list_item(a) for a in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{article_id}", response_model=ArticleResponse)
def get_article(article_id: int, db: Session = Depends(get_db)):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return _to_response(article)


@router.post("", response_model=ArticleResponse, status_code=201)
def create_article(
    data: ArticleCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    article = Article(**data.model_dump(), author_id=current_user.id)
    db.add(article)
    db.commit()
    db.refresh(article)
    return _to_response(article)


@router.put("/{article_id}", response_model=ArticleResponse)
def update_article(
    article_id: int,
    data: ArticleUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(article, key, value)
    db.commit()
    db.refresh(article)
    return _to_response(article)


@router.delete("/{article_id}", status_code=204)
def delete_article(
    article_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    db.delete(article)
    db.commit()


@router.get("/author/{user_id}", response_model=list[ArticleListItem])
def get_user_articles(user_id: int, db: Session = Depends(get_db)):
    articles = (
        db.query(Article)
        .filter(Article.author_id == user_id, Article.is_published == True)
        .order_by(Article.created_at.desc())
        .all()
    )
    return [_to_list_item(a) for a in articles]
