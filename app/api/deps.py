from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_token

from app.repositories.comment import CommentRepository
from app.repositories.post import PostRepository
from app.repositories.user import UserRepository

from app.models.user import UserORM


from app.services.comment import CommentService
from app.services.post import PostService
from app.services.user import UserService
from app.services.auth import AuthService



# --- REPOSITORIES ---

def get_user_repo(db: Session = Depends(get_db)) -> UserRepository:
    return UserRepository(db)

def get_post_repo(db: Session = Depends(get_db)) -> PostRepository:
    return PostRepository(db)

def get_comments_repo(db: Session = Depends(get_db)) -> CommentRepository:
    return CommentRepository(db)

# --- SERVICES ---
def get_user_service(
        user_repo: UserRepository = Depends(get_user_repo),
        post_repo: PostRepository = Depends(get_post_repo),
) -> UserService:
    return UserService(user_repo, post_repo)

def get_post_service(
        post_repo: PostRepository = Depends(get_post_repo),
        user_repo: UserRepository = Depends(get_user_repo)
) -> PostService:
    return PostService(post_repo, user_repo)

def get_comment_service(
        comments_repo: CommentRepository = Depends(get_comments_repo),
        post_repo: PostRepository = Depends(get_post_repo),
        user_repo: UserRepository = Depends(get_user_repo)
) -> CommentService:
    return CommentService(comments_repo, post_repo, user_repo)



oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# --- AuthService ---
def get_auth_service(
    user_repo: UserRepository = Depends(get_user_repo),
) -> AuthService:
    return AuthService(user_repo)

def get_current_user(
        token: str = Depends(oauth2_scheme),
        db: Session = Depends(get_db),
) -> UserORM:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    payload = decode_token(token)
    if payload is None:
        raise credentials_exception

    user_id: str | None = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    user = db.get(UserORM, user_id)
    if user is None:
        raise credentials_exception

    return user