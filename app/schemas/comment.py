from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class CommentSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    text: str
    post_id: str
    author_id: str
    created_at: datetime


class CommentCreateSchema(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    post_id: str
    author_id: str