import uuid
from sqlalchemy import Column, String, ForeignKey, DateTime, Text
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.sql import func
from database import Base

class ForumThread(Base):
    __tablename__ = "forum_threads"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    author_id = Column(CHAR(32), nullable=False)  # from Auth service
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class ForumReply(Base):
    __tablename__ = "forum_replies"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    thread_id = Column(CHAR(32), ForeignKey("forum_threads.id"), nullable=False)
    content = Column(Text, nullable=False)
    author_id = Column(CHAR(32), nullable=False)  # from Auth service
    created_at = Column(DateTime(timezone=True), server_default=func.now())