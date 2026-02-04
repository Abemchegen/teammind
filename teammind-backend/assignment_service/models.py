import uuid
from sqlalchemy import Column, String, ForeignKey, DateTime, Text, Boolean
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.sql import func
from database import Base

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    teacher_id = Column(CHAR(32), nullable=False)  # from Auth service
    due_date = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class AssignmentSubmission(Base):
    __tablename__ = "assignment_submissions"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    assignment_id = Column(CHAR(32), ForeignKey("assignments.id"), nullable=False)
    student_id = Column(CHAR(32), nullable=True)  # from Auth service, null for group submissions
    group_id = Column(CHAR(32), nullable=True)  # from Group service, for group submissions
    submission_type = Column(String, nullable=False)  # 'link' or 'file'
    submission_content = Column(Text, nullable=False)  # URL for links, resource ID for files
    submitted_at = Column(DateTime(timezone=True), server_default=func.now())
    grade = Column(String, nullable=True)  # Optional grade from teacher
    feedback = Column(Text, nullable=True)  # Optional feedback from teacher

class AssignmentResource(Base):
    __tablename__ = "assignment_resources"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    assignment_id = Column(CHAR(32), ForeignKey("assignments.id"), nullable=False)
    resource_type = Column(String, nullable=False)  # 'link' or 'file'
    resource_content = Column(Text, nullable=False)  # URL for links, resource ID for files
    resource_name = Column(String, nullable=False)  # Display name
    uploaded_by = Column(CHAR(32), nullable=False)  # from Auth service
    created_at = Column(DateTime(timezone=True), server_default=func.now())