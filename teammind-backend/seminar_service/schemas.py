from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class SeminarCreate(BaseModel):
    topic: str
    description: str
    location_type: str  # 'online' or 'in_person'
    location: str
    seminar_time: datetime

class SeminarResponse(BaseModel):
    id: str
    topic: str
    description: str
    teacher_id: str
    location_type: str
    location: str
    seminar_time: datetime
    created_at: datetime
    updated_at: datetime

class SeminarUpdate(BaseModel):
    topic: Optional[str] = None
    description: Optional[str] = None
    location_type: Optional[str] = None
    location: Optional[str] = None
    seminar_time: Optional[datetime] = None