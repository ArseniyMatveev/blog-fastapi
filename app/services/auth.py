from app.core.security import create_access_token, hash_password, verify_password
from app.exceptions import ConflictError, UserNotFoundError
from app.models.user import UserORM
from app.repositories.user import UserRepository


class AuthService:
    def __init__(self, user_repo: UserRepository):
        self.user_repo = user_repo

    def register(self, *,
                 username: str,
                 email: str,
                 password: str
    ) -> UserORM:
        if self.user_repo.get_by_username(username) is not None:
            raise ConflictError("Username already taken")

        hashed = hash_password(password)

        return self.user_repo.create_with_password(
            username=username,
            email=email,
            hashed_password=hashed
        )

    def authenticate(self, *, username: str, password: str) -> UserORM:
        user = self.user_repo.get_by_username(username)
        if user is None:
            raise UserNotFoundError("Invalid username or password")

        if not verify_password(password, user.hashed_password):
            raise UserNotFoundError("Invalid username or password")

        return user

    def create_token_for_user(self, user: UserORM) -> str:
        return create_access_token(subject=user.id)