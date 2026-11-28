from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.post import PostORM


class PostRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, post_id: str) -> PostORM | None:
        return self.db.get(PostORM, post_id)

    def list( self, *,
        published: bool | None = None,
        author_id: str | None = None,
        offset: int = 0,
        limit: int = 100,
    ) -> list[PostORM]:
        stmt = select(PostORM)
        if published is not None:
            stmt = stmt.where(PostORM.published == published)
        if author_id is not None:
            stmt = stmt.where(PostORM.author_id == author_id)
        stmt = stmt.order_by(PostORM.created_at.desc()).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def create(
        self,
        *,
        title: str,
        content: str,
        published: bool,
        author_id: str,
    ) -> PostORM:
        post = PostORM(
            title=title,
            content=content,
            published=published,
            author_id=author_id,
        )
        self.db.add(post)
        self.db.commit()
        self.db.refresh(post)
        return post

    def update(
        self,
        post: PostORM,
        *,
        title: str | None = None,
        content: str | None = None,
        published: bool | None = None,
    ) -> PostORM:
        if title is not None:
            post.title = title
        if content is not None:
            post.content = content
        if published is not None:
            post.published = published
        self.db.commit()
        self.db.refresh(post)
        return post

    def delete(self, post: PostORM) -> None:
        self.db.delete(post)
        self.db.commit()