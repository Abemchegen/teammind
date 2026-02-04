from pydantic import BaseModel
from datetime import datetime
from typing import Literal

class GroupCreateRequest(BaseModel):
    name: str
    description: str | None = None

class GroupJoinRequest(BaseModel):
    code: str

class GroupResponse(BaseModel):
    id: str
    name: str
    description: str | None
    creator_id: str
    join_code: str | None
    member_count: int
    created_at: datetime

class GroupMemberResponse(BaseModel):
    userId: str
    groupId: str
    role: Literal["member", "admin"]
    joinedAt: datetime
    userName: str

class TaskCreateRequest(BaseModel):
    title: str
    description: str | None = None
    due_date: datetime | None = None

class TaskResponse(BaseModel):
    id: str
    group_id: str
    title: str
    description: str | None
    created_by: str
    assigned_to: str | None
    due_date: datetime | None
    status: Literal["open", "in_progress", "completed"]
    created_at: datetime
    updated_at: datetime