from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import Base, engine
from models import Seminar
from schemas import SeminarCreate, SeminarResponse, SeminarUpdate
from dependencies import get_current_user, get_db
from datetime import datetime
from typing import List
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="TeamMind Seminar Service", openapi_tags=[{"name": "seminars", "description": "Seminar operations"}])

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

# Helper function to check if user is teacher
def is_teacher(current_user: dict) -> bool:
    return current_user.get("role") == "teacher"

# Helper function to check if user is admin
def is_admin(current_user: dict) -> bool:
    return current_user.get("role") == "admin"

@app.post("/seminars", response_model=SeminarResponse)
def create_seminar(
    request: SeminarCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not is_teacher(current_user) and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only teachers can create seminars")

    seminar = Seminar(
        topic=request.topic,
        description=request.description,
        teacher_id=current_user["user_id"],
        location_type=request.location_type,
        location=request.location,
        seminar_time=request.seminar_time
    )
    db.add(seminar)
    db.commit()
    db.refresh(seminar)

    return SeminarResponse(
        id=seminar.id,
        topic=seminar.topic,
        description=seminar.description,
        teacher_id=seminar.teacher_id,
        location_type=seminar.location_type,
        location=seminar.location,
        seminar_time=seminar.seminar_time,
        created_at=seminar.created_at,
        updated_at=seminar.updated_at
    )

@app.get("/seminars", response_model=List[SeminarResponse])
def list_seminars(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    seminars = db.query(Seminar).order_by(Seminar.seminar_time.desc()).all()

    return [
        SeminarResponse(
            id=s.id,
            topic=s.topic,
            description=s.description,
            teacher_id=s.teacher_id,
            location_type=s.location_type,
            location=s.location,
            seminar_time=s.seminar_time,
            created_at=s.created_at,
            updated_at=s.updated_at
        ) for s in seminars
    ]

@app.get("/seminars/{seminar_id}", response_model=SeminarResponse)
def get_seminar(
    seminar_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    seminar = db.query(Seminar).filter(Seminar.id == seminar_id).first()
    if not seminar:
        raise HTTPException(status_code=404, detail="Seminar not found")

    return SeminarResponse(
        id=seminar.id,
        topic=seminar.topic,
        description=seminar.description,
        teacher_id=seminar.teacher_id,
        location_type=seminar.location_type,
        location=seminar.location,
        seminar_time=seminar.seminar_time,
        created_at=seminar.created_at,
        updated_at=seminar.updated_at
    )

@app.put("/seminars/{seminar_id}", response_model=SeminarResponse)
def update_seminar(
    seminar_id: str,
    request: SeminarUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    seminar = db.query(Seminar).filter(Seminar.id == seminar_id).first()
    if not seminar:
        raise HTTPException(status_code=404, detail="Seminar not found")

    if seminar.teacher_id != current_user["user_id"] and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only the seminar creator or admin can update it")

    # Update only provided fields
    if request.topic is not None:
        seminar.topic = request.topic
    if request.description is not None:
        seminar.description = request.description
    if request.location_type is not None:
        seminar.location_type = request.location_type
    if request.location is not None:
        seminar.location = request.location
    if request.seminar_time is not None:
        seminar.seminar_time = request.seminar_time

    seminar.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(seminar)

    return SeminarResponse(
        id=seminar.id,
        topic=seminar.topic,
        description=seminar.description,
        teacher_id=seminar.teacher_id,
        location_type=seminar.location_type,
        location=seminar.location,
        seminar_time=seminar.seminar_time,
        created_at=seminar.created_at,
        updated_at=seminar.updated_at
    )

@app.delete("/seminars/{seminar_id}")
def delete_seminar(
    seminar_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    seminar = db.query(Seminar).filter(Seminar.id == seminar_id).first()
    if not seminar:
        raise HTTPException(status_code=404, detail="Seminar not found")

    if seminar.teacher_id != current_user["user_id"] and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only the seminar creator or admin can delete it")

    db.delete(seminar)
    db.commit()

    return {"message": "Seminar deleted successfully"}

@app.get("/seminars/upcoming", response_model=List[SeminarResponse])
def get_upcoming_seminars(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from datetime import datetime
    now = datetime.utcnow()

    seminars = db.query(Seminar).filter(
        Seminar.seminar_time >= now
    ).order_by(Seminar.seminar_time.asc()).all()

    return [
        SeminarResponse(
            id=s.id,
            topic=s.topic,
            description=s.description,
            teacher_id=s.teacher_id,
            location_type=s.location_type,
            location=s.location,
            seminar_time=s.seminar_time,
            created_at=s.created_at,
            updated_at=s.updated_at
        ) for s in seminars
    ]

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("SEMINAR_SERVICE_PORT", "8007"))
    uvicorn.run(app, host="127.0.0.1", port=port)