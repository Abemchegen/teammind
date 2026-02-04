from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import os
import shutil
import uuid
from pathlib import Path
from dotenv import load_dotenv
from models import Resource, Base
from database import engine
from schemas import ResourceResponse, ResourceUploadRequest, LinkResourceRequest
from dependencies import get_current_user, verify_task_assignment
from database import get_db

# Load environment variables
load_dotenv()

app = FastAPI(title="TeamMind Resource Service")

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

# Create uploads directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@app.post("/tasks/{taskId}/resources", response_model=ResourceResponse)
async def upload_resource(
    taskId: str,
    file: UploadFile = File(...),
    description: str = Form(None),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify task assignment
    await verify_task_assignment(taskId, current_user["user_id"])

    # Validate file
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    # Generate unique filename
    file_extension = Path(file.filename).suffix
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = UPLOAD_DIR / unique_filename

    # Save file
    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # Get file size
    file_size = file_path.stat().st_size

    # Create resource record
    resource = Resource(
        task_id=taskId,
        uploaded_by=current_user.get("user_id"),
        filename=unique_filename,
        original_filename=file.filename,
        file_path=str(file_path),
        file_size=str(file_size),
        content_type=file.content_type or "application/octet-stream",
        resource_type="file",
        title=file.filename,  # Use filename as title for task resources
        description=description,
        is_public=False  # Task resources are not public by default
    )

    db.add(resource)
    db.commit()
    db.refresh(resource)

    return ResourceResponse(
        id=resource.id,
        task_id=resource.task_id,
        uploaded_by=resource.uploaded_by,
        filename=resource.filename,
        original_filename=resource.original_filename,
        file_size=resource.file_size,
        content_type=resource.content_type,
        url=resource.url,
        resource_type=resource.resource_type,
        title=resource.title,
        description=resource.description,
        is_public=resource.is_public,
        uploaded_at=resource.uploaded_at
    )

@app.get("/tasks/{taskId}/resources", response_model=list[ResourceResponse])
def list_task_resources(taskId: str, db: Session = Depends(get_db)):
    resources = db.query(Resource).filter(Resource.task_id == taskId).all()
    return [
        ResourceResponse(
            id=r.id,
            task_id=r.task_id,
            uploaded_by=r.uploaded_by,
            filename=r.filename,
            original_filename=r.original_filename,
            file_size=r.file_size,
            content_type=r.content_type,
            url=r.url,
            resource_type=r.resource_type,
            title=r.title,
            description=r.description,
            is_public=r.is_public,
            uploaded_at=r.uploaded_at
        ) for r in resources
    ]

@app.get("/resources/{resourceId}")
def download_resource(resourceId: str, db: Session = Depends(get_db)):
    resource = db.query(Resource).filter(Resource.id == resourceId).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    if resource.resource_type == "link":
        raise HTTPException(status_code=400, detail="Cannot download link resources")

    file_path = Path(resource.file_path)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found on disk")

    return FileResponse(
        path=file_path,
        filename=resource.original_filename,
        media_type=resource.content_type
    )

# General resources endpoints (not task-specific)

@app.post("/resources/files", response_model=ResourceResponse)
async def upload_general_resource(
    file: UploadFile = File(...),
    title: str = Form(...),
    description: str = Form(None),
    is_public: bool = Form(True),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate file
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    # Generate unique filename
    file_extension = Path(file.filename).suffix
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = UPLOAD_DIR / unique_filename

    # Save file
    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # Get file size
    file_size = file_path.stat().st_size

    # Create resource record
    resource = Resource(
        uploaded_by=current_user.get("user_id"),
        filename=unique_filename,
        original_filename=file.filename,
        file_path=str(file_path),
        file_size=str(file_size),
        content_type=file.content_type or "application/octet-stream",
        resource_type="file",
        title=title,
        description=description,
        is_public=is_public
    )

    db.add(resource)
    db.commit()
    db.refresh(resource)

    return ResourceResponse(
        id=resource.id,
        task_id=resource.task_id,
        uploaded_by=resource.uploaded_by,
        filename=resource.filename,
        original_filename=resource.original_filename,
        file_size=resource.file_size,
        content_type=resource.content_type,
        url=resource.url,
        resource_type=resource.resource_type,
        title=resource.title,
        description=resource.description,
        is_public=resource.is_public,
        uploaded_at=resource.uploaded_at
    )

@app.post("/resources/links", response_model=ResourceResponse)
def create_link_resource(
    request: LinkResourceRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Create resource record
    resource = Resource(
        uploaded_by=current_user.get("user_id"),
        url=request.url,
        resource_type="link",
        title=request.title,
        description=request.description,
        is_public=request.is_public
    )

    db.add(resource)
    db.commit()
    db.refresh(resource)

    return ResourceResponse(
        id=resource.id,
        task_id=resource.task_id,
        uploaded_by=resource.uploaded_by,
        filename=resource.filename,
        original_filename=resource.original_filename,
        file_size=resource.file_size,
        content_type=resource.content_type,
        url=resource.url,
        resource_type=resource.resource_type,
        title=resource.title,
        description=resource.description,
        is_public=resource.is_public,
        uploaded_at=resource.uploaded_at
    )

# Internal service endpoints (no authentication required for service-to-service calls)

@app.post("/internal/resources/files", response_model=ResourceResponse)
async def upload_resource_internal(
    file: UploadFile = File(...),
    title: str = Form(...),
    description: str = Form(None),
    uploaded_by: str = Form(...),
    is_public: bool = Form(False),
    db: Session = Depends(get_db)
):
    """Internal endpoint for other services to upload files without authentication"""
    # Validate file
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    # Generate unique filename
    file_extension = Path(file.filename).suffix
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = UPLOAD_DIR / unique_filename

    # Save file
    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # Get file size
    file_size = file_path.stat().st_size

    # Create resource record
    resource = Resource(
        uploaded_by=uploaded_by,
        filename=unique_filename,
        original_filename=file.filename,
        file_path=str(file_path),
        file_size=str(file_size),
        content_type=file.content_type or "application/octet-stream",
        resource_type="file",
        title=title,
        description=description,
        is_public=is_public
    )

    db.add(resource)
    db.commit()
    db.refresh(resource)

    return ResourceResponse(
        id=resource.id,
        task_id=resource.task_id,
        uploaded_by=resource.uploaded_by,
        filename=resource.filename,
        original_filename=resource.original_filename,
        file_size=resource.file_size,
        content_type=resource.content_type,
        url=resource.url,
        resource_type=resource.resource_type,
        title=resource.title,
        description=resource.description,
        is_public=resource.is_public,
        uploaded_at=resource.uploaded_at
    )

@app.get("/resources", response_model=list[ResourceResponse])
def get_resources(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get public resources and resources uploaded by current user
    resources = db.query(Resource).filter(
        (Resource.is_public == True) | (Resource.uploaded_by == current_user.get("user_id"))
    ).order_by(Resource.uploaded_at.desc()).all()

    return [
        ResourceResponse(
            id=r.id,
            task_id=r.task_id,
            uploaded_by=r.uploaded_by,
            filename=r.filename,
            original_filename=r.original_filename,
            file_size=r.file_size,
            content_type=r.content_type,
            url=r.url,
            resource_type=r.resource_type,
            title=r.title,
            description=r.description,
            is_public=r.is_public,
            uploaded_at=r.uploaded_at
        ) for r in resources
    ]

@app.delete("/resources/{resourceId}")
def delete_resource(
    resourceId: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(Resource).filter(Resource.id == resourceId).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    # Only allow deletion by the uploader
    if resource.uploaded_by != current_user.get("user_id"):
        raise HTTPException(status_code=403, detail="Not authorized to delete this resource")

    # Delete file if it's a file resource
    if resource.resource_type == "file" and resource.file_path:
        file_path = Path(resource.file_path)
        if file_path.exists():
            file_path.unlink()

    # Delete from database
    db.delete(resource)
    db.commit()

    return {"message": "Resource deleted successfully"}

# from fastapi.openapi.utils import get_openapi

# def custom_openapi():
#     if app.openapi_schema:
#         return app.openapi_schema
#     openapi_schema = get_openapi(
#         title="TeamMind Resource Service",
#         version="1.0.0",
#         routes=app.routes,
#     )
#     openapi_schema["components"]["securitySchemes"] = {
#         "BearerAuth": {
#             "type": "http",
#             "scheme": "bearer",
#             "bearerFormat": "JWT"
#         }
#     }
#     for path in openapi_schema["paths"].values():
#         for method in path.values():
#             method.setdefault("security", [{"BearerAuth": []}])
#     app.openapi_schema = openapi_schema
#     return app.openapi_schema

# app.openapi = custom_openapi

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("RESOURCE_SERVICE_PORT", "8004"))
    uvicorn.run(app, host="127.0.0.1", port=port)