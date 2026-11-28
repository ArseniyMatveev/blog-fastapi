from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PostSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    content: str
    published: bool
    author_id: str
    created_at: datetime


class PostCreateSchema(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    content: str
    published: bool = False
    author_id: str


class PostUpdateSchema(BaseModel):
    title: str | None = None
    content: str | None = None
    published: bool | None = None