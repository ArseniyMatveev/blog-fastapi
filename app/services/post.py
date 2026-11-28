from app.exceptions import PostNotFoundError, UserNotFoundError
from app.models.post import PostORM
from app.repositories.post import PostRepository
from app.repositories.user import UserRepository


class PostService:
    def __init__(self, post_repo: PostRepository, user_repo: UserRepository):
        self.post_repo = post_repo
        self.user_repo = user_repo

    def get(self, post_id: str) -> PostORM:
        post = self.post_repo.get_by_id(post_id)
        if post is None:
            raise PostNotFoundError(post_id)
        return post

    def list(
        self,
        *,
        published: bool | None = None,
        author_id: str | None = None,
        offset: int = 0,
        limit: int = 100,
    ) -> list[PostORM]:
        return self.post_repo.list(
            published=published, author_id=author_id, offset=offset, limit=limit
        )

    def create(
        self,
        *,
        title: str,
        content: str,
        published: bool,
        author_id: str,
    ) -> PostORM:
        # Бизнес-правило: автор должен существовать
        if self.user_repo.get_by_id(author_id) is None:
            raise UserNotFoundError(author_id)
        return self.post_repo.create(
            title=title, content=content, published=published, author_id=author_id
        )

    def update(
        self,
        post_id: str,
        *,
        title: str | None = None,
        content: str | None = None,
        published: bool | None = None,
    ) -> PostORM:
        post = self.get(post_id)
        return self.post_repo.update(
            post, title=title, content=content, published=published
        )

    def delete(self, post_id: str) -> None:
        post = self.get(post_id)
        self.post_repo.delete(post)