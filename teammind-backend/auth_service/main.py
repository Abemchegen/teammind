from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from uuid import UUID
from database import SessionLocal, Base, engine
from models import User
from schemas import (
    UserRegistrationRequest, UserLoginRequest, AuthResponse,
    UserResponse, UserProfileUpdateRequest, UserRoleUpdateRequest, ChangePasswordRequest
)
from utils import hash_password, verify_password, create_access_token, decode_token
from dependencies import get_current_user, get_db
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="TeamMind Auth Service")

# Add CORS middleware
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/register", response_model=AuthResponse)
def register(request: UserRegistrationRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.username == request.username).first():
        raise HTTPException(status_code=400, detail="Username already exists")
    if db.query(User).filter(User.email == request.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
    hashed = hash_password(request.password)
    user = User(
        username=request.username,
        email=request.email,
        hashed_password=hashed,
        full_name=request.fullName,
        role=request.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.username, user.role)
    return AuthResponse(
        token=token,
        user=UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            fullName=user.full_name,
            bio=user.bio,
            role=user.role,
            createdAt=user.created_at
        )
    )

@app.post("/login", response_model=AuthResponse)
def login(request: UserLoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == request.username).first()
    if not user or not verify_password(request.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(user.id, user.username, user.role)
    return AuthResponse(
        token=token,
        user=UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            fullName=user.full_name,
            bio=user.bio,
            role=user.role,
            createdAt=user.created_at
        )
    )

# Helper endpoint for other services to validate token and get user info
@app.get("/validate-token")
def validate_token(token: str = Query(...), db: Session = Depends(get_db)):
    payload = decode_token(token)
    user = db.query(User).filter(User.id == payload["user_id"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "user_id": user.id,
        "username": user.username,
        "role": user.role
    }

# Helper endpoint to get user info by ID
@app.get("/users/{user_id}")
def get_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "fullName": user.full_name,
        "role": user.role
    }

@app.put("/users/{user_id}")
def update_user(user_id: str, request: UserProfileUpdateRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if request.fullName is not None:
        user.full_name = request.fullName
    if request.bio is not None:
        user.bio = request.bio
    db.commit()
    db.refresh(user)
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "fullName": user.full_name,
        "bio": user.bio,
        "role": user.role
    }

@app.delete("/users/{user_id}")
def delete_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

@app.put("/users/{user_id}/password")
def change_password(
    user_id: str,
    request: ChangePasswordRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Ensure user can only change their own password
    if current_user["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="You can only change your own password")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Verify current password
    if not verify_password(request.current_password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    # Hash new password
    hashed_new = hash_password(request.new_password)
    user.hashed_password = hashed_new
    db.commit()
    
    return {"message": "Password changed successfully"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("AUTH_SERVICE_PORT", "8001"))
    uvicorn.run(app, host="127.0.0.1", port=port)