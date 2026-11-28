from app.exceptions import UserNotFoundError
from app.models.user import UserORM
from app.repositories.post import PostRepository
from app.repositories.user import UserRepository
from app.core.security import hash_password
from app.exceptions import ConflictError


class UserService:
    def __init__(self, user_repo: UserRepository, post_repo: PostRepository) -> None:
        self.user_repo = user_repo
        self.post_repo = post_repo

    def get(self, user_id: str) -> UserORM:
        user = self.user_repo.get_by_id(user_id)
        if user is None:
            raise UserNotFoundError(user_id)
        return user

    def list(self, offset: int = 0, limit: int = 100) -> list[UserORM]:
        return self.user_repo.list(offset=offset, limit=limit)

    def create(self, *, username: str, email: str, password: str) -> UserORM:
        if self.user_repo.get_by_username(username) is not None:
            raise ConflictError("Username already taken")
        hashed = hash_password(password)
        return self.user_repo.create_with_password(
            username=username, email=email, hashed_password=hashed
        )

    def update(self, user_id: str, *, username: str | None = None,
               email: str | None = None,
    ) -> UserORM:
        user = self.get(user_id)
        return self.user_repo.update(user, username=username, email=email)

    def delete(self, user_id: str) -> None:
        user = self.get(user_id)
        self.user_repo.delete(user)