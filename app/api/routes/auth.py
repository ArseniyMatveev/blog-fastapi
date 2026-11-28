from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm

from app.api.deps import get_auth_service
from app.schemas.auth import TokenSchema, UserRegisterSchema
from app.schemas.user import UserSchema, UserCreateSchema
from app.services.auth import AuthService


router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register",
             response_model=UserSchema,
             status_code=status.HTTP_201_CREATED)
def register(payload: UserCreateSchema,
             service: AuthService = Depends(get_auth_service)
):
    return service.register(
        username=payload.username,
        email=payload.email,
        password=payload.password
    )

@router.post("/login",
             response_model=TokenSchema)
def login(
        form_data: OAuth2PasswordRequestForm = Depends(),
        service: AuthService = Depends(get_auth_service)
):
    user = service.authenticate(
        username=form_data.username,
        password=form_data.password
    )
    token = service.create_token_for_user(user)
    return TokenSchema(access_token=token)