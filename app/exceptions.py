from fastapi import HTTPException, status


class NotFoundError(HTTPException):
    def __init__(self, detail: str = "Not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)


class ConflictError(HTTPException):
    def __init__(self, detail: str = "Conflict"):
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail=detail)


class UserNotFoundError(NotFoundError):
    def __init__(self, user_id: str):
        super().__init__(detail=f"User {user_id} not found")


class PostNotFoundError(NotFoundError):
    def __init__(self, post_id: str):
        super().__init__(detail=f"Post {post_id} not found")


class CommentNotFoundError(NotFoundError):
    def __init__(self, comment_id: str):
        super().__init__(detail=f"Comment {comment_id} not found")