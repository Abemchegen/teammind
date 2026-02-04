from pydantic import BaseModel, EmailStr
from uuid import UUID
from datetime import datetime
from typing import Literal

class UserRegistrationRequest(BaseModel):
    username: str
    email: EmailStr
    password: str
    fullName: str | None = None
    role: Literal["student", "teacher", "admin"] = "student"

class UserLoginRequest(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: EmailStr
    fullName: str | None = None
    bio: str | None = None
    role: Literal["student", "teacher", "admin"]
    createdAt: datetime

class AuthResponse(BaseModel):
    token: str
    user: UserResponse

class UserProfileUpdateRequest(BaseModel):
    fullName: str | None = None
    bio: str | None = None

class UserRoleUpdateRequest(BaseModel):
    role: Literal["student", "teacher", "admin"]

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str