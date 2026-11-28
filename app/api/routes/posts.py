from fastapi import APIRouter, Depends, Query, status

from app.api.deps import get_post_service
from app.schemas.post import PostCreateSchema, PostSchema, PostUpdateSchema
from app.services.post import PostService


router = APIRouter(prefix="/posts", tags=["posts"])


@router.get("", response_model=list[PostSchema], tags=["posts"])
def list_posts(
        published: bool | None = None,
        author_id: str | None = None,
        offset: int = Query(0, ge=0),
        limit: int = Query(100, ge=1, le=500),
        service: PostService = Depends(get_post_service),
):
    return service.list(
        published=published,
        author_id=author_id,
        offset=offset,
        limit=limit
    )

@router.get("/{post_id}", response_model=PostSchema, tags=["posts"])
def get_post(
        post_id: str,
        service: PostService = Depends(get_post_service)
):
    return service.get(post_id)

@router.post("",
             response_model=PostSchema,
             status_code=status.HTTP_201_CREATED,
             tags=["posts"])
def create_post(
        payload: PostCreateSchema,
        service: PostService = Depends(get_post_service)
):
    return service.create(
        title=payload.title,
        content=payload.content,
        published=payload.published,
        author_id=payload.author_id
    )

@router.patch("/{post_id}", response_model=PostSchema, tags=["posts"])
def update_post(
        post_id: str,
        payload: PostUpdateSchema,
        service: PostService = Depends(get_post_service),
):
    return service.update(
        post_id=post_id,
        title=payload.title,
        content=payload.content,
        published=payload.published
    )

@router.delete("/{post_id}",
               status_code=status.HTTP_204_NO_CONTENT,
               tags=["posts"])
def delete_post(
        post_id: str,
        service: PostService = Depends(get_post_service)
):
    service.delete(post_id)