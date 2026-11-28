import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    def __init__(self):
        if not self.DATABASE_URL:
            raise RuntimeError("DATABASE_URL не задан. Проверьте .env")
        if not self.SECRET_KEY:
            raise RuntimeError("SECRET_KEY не задан. Проверьте .env")
        if len(self.SECRET_KEY) < 32:
            raise RuntimeError("SECRET_KEY слишком короткий (мин. 32 символа)")

settings = Settings()