from app.exceptions import CommentNotFoundError, PostNotFoundError, UserNotFoundError
from app.models.comment import CommentORM
from app.repositories.comment import CommentRepository
from app.repositories.post import PostRepository
from app.repositories.user import UserRepository


class CommentService:
    def __init__(
        self,
        comment_repo: CommentRepository,
        post_repo: PostRepository,
        user_repo: UserRepository,
    ):
        self.comment_repo = comment_repo
        self.post_repo = post_repo
        self.user_repo = user_repo

    def list_by_post(self, post_id: str) -> list[CommentORM]:
        if self.post_repo.get_by_id(post_id) is None:
            raise PostNotFoundError(post_id)
        return self.comment_repo.list_by_post(post_id)

    def create(self, *, text: str, post_id: str, author_id: str) -> CommentORM:
        if self.post_repo.get_by_id(post_id) is None:
            raise PostNotFoundError(post_id)
        if self.user_repo.get_by_id(author_id) is None:
            raise UserNotFoundError(author_id)
        return self.comment_repo.create(text=text, post_id=post_id, author_id=author_id)

    def delete(self, comment_id: str) -> None:
        comment = self.comment_repo.get_by_id(comment_id)
        if comment is None:
            raise CommentNotFoundError(comment_id)
        self.comment_repo.delete(comment)