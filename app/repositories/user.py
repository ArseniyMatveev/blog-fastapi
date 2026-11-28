from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.exceptions import ConflictError
from app.models.user import UserORM

from psycopg.errors import UniqueViolation


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: str) -> UserORM | None:
        return self.db.get(UserORM, user_id)

    def get_by_username(self, username: str) -> UserORM | None:
        return self.db.scalars(
            select(UserORM).where(UserORM.username == username)
        ).first()

    # УЗНАТЬ ЧТО ОНА ДЕЛАЕТ
    def list(self, offset: int = 0, limit: int = 100) -> list[UserORM]:
        stmt = (
            select(UserORM)
            .order_by(UserORM.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.db.scalars(stmt).all())

    def update(self, user: UserORM, *,
               username: str | None = None,
               email: str | None = None
    ) -> UserORM:
        if username is not None:
            user.username = username
        if email is not None:
            user.email = email

        try:
            self.db.commit()
        except IntegrityError as e:
            self.db.rollback()
            raise ConflictError("Username or email already exists") from e
        self.db.refresh(user)

        return user

    def delete(self, user: UserORM) -> None:
        self.db.delete(user)
        self.db.commit()

    def create_with_password(
            self, *, username: str, email: str, hashed_password: str
    ) -> UserORM:
        user = UserORM(
            username=username, email=email, hashed_password=hashed_password
        )
        self.db.add(user)
        try:
            self.db.commit()
        except IntegrityError as e:
            self.db.rollback()
            if isinstance(e.orig, UniqueViolation):
                raise ConflictError("Username or email already exists") from e
            raise  # NOT NULL, FK, CHECK → 500 с честным трейсбеком
        self.db.refresh(user)
        return user
