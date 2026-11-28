from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.comment import CommentORM


class CommentRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, comment_id: str) -> CommentORM | None:
        return self.db.get(CommentORM, comment_id)

    def list_by_post(self, post_id: str) -> list[CommentORM]:
        stmt = (
            select(CommentORM)
            .where(CommentORM.post_id == post_id)
            .order_by(CommentORM.created_at.asc())
        )
        return list(self.db.scalars(stmt).all())

    def create(self, *, text: str, post_id: str, author_id: str) -> CommentORM:
        comment = CommentORM(text=text, post_id=post_id, author_id=author_id)
        self.db.add(comment)
        self.db.commit()
        self.db.refresh(comment)
        return comment

    def delete(self, comment: CommentORM) -> None:
        self.db.delete(comment)
        self.db.commit()