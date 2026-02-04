from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class AssignmentCreate(BaseModel):
    title: str
    description: str
    due_date: Optional[datetime] = None

class AssignmentResponse(BaseModel):
    id: str
    title: str
    description: str
    teacher_id: str
    due_date: Optional[datetime]
    created_at: datetime
    updated_at: datetime

class AssignmentSubmissionCreate(BaseModel):
    submission_type: str  # 'link' or 'file'
    submission_content: str
    is_group_submission: bool = False

class AssignmentSubmissionResponse(BaseModel):
    id: str
    assignment_id: str
    student_id: Optional[str]
    student_name: Optional[str]
    group_id: Optional[str]
    group_name: Optional[str]
    submission_type: str
    submission_content: str
    submitted_at: datetime
    grade: Optional[str]
    feedback: Optional[str]

class AssignmentResourceCreate(BaseModel):
    resource_type: str  # 'link' or 'file'
    resource_content: str
    resource_name: str

class AssignmentResourceResponse(BaseModel):
    id: str
    assignment_id: str
    resource_type: str
    resource_content: str
    resource_name: str
    uploaded_by: str
    created_at: datetime

class GradeSubmissionRequest(BaseModel):
    grade: str | None = None
    feedback: str | None = None