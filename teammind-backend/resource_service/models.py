import uuid
from sqlalchemy import Column, String, ForeignKey, DateTime, Boolean
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.sql import func
from database import Base

class Resource(Base):
    __tablename__ = "resources"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    task_id = Column(CHAR(32), nullable=True)  # Optional - for task-specific resources
    uploaded_by = Column(CHAR(32), nullable=False)  # user_id from Auth service
    filename = Column(String, nullable=True)  # Optional for links
    original_filename = Column(String, nullable=True)  # Optional for links
    file_path = Column(String, nullable=True)  # Optional for links
    file_size = Column(String, nullable=True)  # Optional for links
    content_type = Column(String, nullable=True)  # Optional for links
    url = Column(String, nullable=True)  # For link resources
    resource_type = Column(String, nullable=False, default="file")  # "file" or "link"
    title = Column(String, nullable=False)  # Resource title
    description = Column(String)
    is_public = Column(Boolean, default=True)  # Whether visible to all students
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())