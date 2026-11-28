from fastapi import APIRouter, Depends, status

from app.api.deps import get_comment_service
from app.schemas.comment import CommentCreateSchema, CommentSchema
from app.services.comment import CommentService

router = APIRouter(tags=["comments"])


@router.get("/posts/{post_id}/comments", response_model=list[CommentSchema])
def list_post_comments(
    post_id: str,
    service: CommentService = Depends(get_comment_service),
):
    return service.list_by_post(post_id)


@router.post(
    "/comments",
    response_model=CommentSchema,
    status_code=status.HTTP_201_CREATED
)
def create_comment(
    payload: CommentCreateSchema,
    service: CommentService = Depends(get_comment_service),
):
    return service.create(
        text=payload.text,
        post_id=payload.post_id,
        author_id=payload.author_id
    )


@router.delete("/comments/{comment_id}",
               status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(
    comment_id: str,
    service: CommentService = Depends(get_comment_service),
):
    service.delete(comment_id)