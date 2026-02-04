from pydantic import BaseModel
from datetime import datetime

class ForumThreadCreate(BaseModel):
    title: str
    content: str

class ForumThreadResponse(BaseModel):
    id: str
    title: str
    content: str
    author_id: str
    created_at: datetime
    updated_at: datetime
    reply_count: int

class ForumReplyCreate(BaseModel):
    content: str

class ForumReplyResponse(BaseModel):
    id: str
    thread_id: str
    content: str
    author_id: str
    created_at: datetime