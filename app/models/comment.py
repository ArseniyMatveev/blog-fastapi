from datetime import datetime
from uuid import uuid4

from sqlalchemy import ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class CommentORM(Base):
    __tablename__ = "comments"

    id: Mapped[str] = mapped_column(primary_key=True, default=lambda: str(uuid4()))
    text: Mapped[str]
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())

    post_id: Mapped[str] = mapped_column(ForeignKey("posts.id", ondelete="CASCADE"))
    post: Mapped["PostORM"] = relationship(back_populates="comments")

    author_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    author: Mapped["UserORM"] = relationship(back_populates="comments")