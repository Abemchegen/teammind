import uuid
from sqlalchemy import Column, String, ForeignKey, DateTime, Text
from sqlalchemy.dialects.sqlite import CHAR
from sqlalchemy.sql import func
from database import Base

class Seminar(Base):
    __tablename__ = "seminars"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    topic = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    teacher_id = Column(CHAR(32), nullable=False)  # from Auth service
    location_type = Column(String, nullable=False)  # 'online' or 'in_person'
    location = Column(Text, nullable=False)  # Address for in-person, URL for online
    seminar_time = Column(DateTime(timezone=True), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())