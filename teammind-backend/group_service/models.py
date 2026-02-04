import uuid
from sqlalchemy import Column, String, ForeignKey, DateTime
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.sql import func
from database import Base

class Group(Base):
    __tablename__ = "groups"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    name = Column(String, nullable=False)
    description = Column(String)
    creator_id = Column(CHAR(32), nullable=False)  # user_id from Auth service
    join_code = Column(String, unique=True, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class GroupMember(Base):
    __tablename__ = "group_members"

    group_id = Column(CHAR(32), ForeignKey("groups.id"), primary_key=True)
    user_id = Column(CHAR(32), primary_key=True)  # from Auth service
    role = Column(String, default="member")  # member or admin
    joined_at = Column(DateTime(timezone=True), server_default=func.now())

class Task(Base):
    __tablename__ = "tasks"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    group_id = Column(CHAR(32), ForeignKey("groups.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(String)
    created_by = Column(CHAR(32), nullable=False)  # user_id from Auth service
    assigned_to = Column(CHAR(32), nullable=True)  # user_id from Auth service
    due_date = Column(DateTime(timezone=True), nullable=True)
    status = Column(String, default="open")  # open, in_progress, completed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())