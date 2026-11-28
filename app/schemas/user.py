from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserSchema(BaseModel):
    # from_attributes=True → Pydantic умеет читать атрибуты ORM-объекта
    model_config = ConfigDict(from_attributes=True)

    id: str
    username: str
    email: EmailStr
    created_at: datetime


class UserCreateSchema(BaseModel):
    username: str = Field(min_length=3, max_length=20)
    email: EmailStr
    password: str


class UserUpdateSchema(BaseModel):
    username: str | None = None
    email: EmailStr | None = None