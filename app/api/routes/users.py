from fastapi import APIRouter, Depends, Query, status

from app.api.deps import get_user_service
from app.schemas.user import UserCreateSchema, UserSchema, UserUpdateSchema
from app.services.user import UserService

from app.api.deps import get_current_user
from app.models.user import UserORM


router = APIRouter(prefix="/users", tags=["users"])

@router.get("/me", response_model=UserSchema)
def get_me(current_user: UserORM = Depends(get_current_user)):
    return current_user

@router.get("", response_model=list[UserSchema])
def list_users(
        offset: int = Query(0, ge=0),
        limit: int = Query(100, ge=1, le=500),
        service: UserService = Depends(get_user_service)
):
    return service.list(offset=offset, limit=limit)

@router.get("/{user_id}", response_model=UserSchema)
def get_user(
        user_id: str,
        service: UserService = Depends(get_user_service)
):
    return service.get(user_id)

@router.post("", response_model=UserSchema, status_code=status.HTTP_201_CREATED)
def crate_user(
        payload: UserCreateSchema,
        service: UserService = Depends(get_user_service)
):
    return service.create(
        username=payload.username,
        email=payload.email,
        password=payload.password)

@router.patch("/{user_id}", response_model=UserSchema)
def update_user(
        user_id: str,
        payload: UserUpdateSchema,
        service: UserService = Depends(get_user_service)
):
    return service.update(
        user_id,
        username=payload.username,
        email=payload.email,
        )

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
        user_id: str,
        service: UserService = Depends(get_user_service)
):
    service.delete(user_id)

