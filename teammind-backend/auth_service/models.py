import uuid
from sqlalchemy import func, Column, String, DateTime, LargeBinary
from sqlalchemy.dialects.sqlite import CHAR
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(CHAR(32), primary_key=True, default=lambda: str(uuid.uuid4()).replace('-', ''))
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    bio = Column(String, nullable=True)
    hashed_password = Column(LargeBinary, nullable=False)    
    role = Column(String, nullable=False)  # student, teacher, admin
    created_at = Column(DateTime(timezone=True), server_default=func.now())