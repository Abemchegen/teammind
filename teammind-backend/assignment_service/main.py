from datetime import datetime
from pathlib import Path
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from database import Base, engine
from models import Assignment, AssignmentSubmission, AssignmentResource
from schemas import (
    AssignmentCreate, AssignmentResponse, AssignmentSubmissionCreate,
    AssignmentSubmissionResponse, AssignmentResourceCreate, AssignmentResourceResponse,
    GradeSubmissionRequest
)
from dependencies import get_current_user, get_db
import os
import requests
from typing import List, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="TeamMind Assignment Service", openapi_tags=[{"name": "assignments", "description": "Assignment operations"}])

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

# Resource service URL
RESOURCE_SERVICE_URL = os.getenv("RESOURCE_SERVICE_URL", "http://localhost:8004")

# Group service URL
GROUP_SERVICE_URL = os.getenv("GROUP_SERVICE_URL", "http://localhost:8002")

AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL","http://localhost:8001")

# Helper function to check if user is teacher
def is_teacher(current_user: dict) -> bool:
    return current_user.get("role") == "teacher"

# Helper function to check if user is admin
def is_admin(current_user: dict) -> bool:
    return current_user.get("role") == "admin"

# Helper function to upload file to resource service
def upload_file_to_resource_service(file: UploadFile, title: str, description: str = None, uploaded_by: str = None) -> str:
    """Upload a file to the resource service and return the resource ID"""
    try:
        # Prepare the multipart form data
        files = {"file": (file.filename, file.file, file.content_type)}
        data = {"title": title, "is_public": "false"}
        if description:
            data["description"] = description
        if uploaded_by:
            data["uploaded_by"] = uploaded_by

        response = requests.post(
            f"{RESOURCE_SERVICE_URL}/internal/resources/files",
            files=files,
            data=data
        )

        if response.status_code == 200:
            resource_data = response.json()
            return resource_data["id"]
        else:
            raise HTTPException(status_code=500, detail=f"Failed to upload file to resource service: {response.text}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading file: {str(e)}")

@app.post("/assignments", response_model=AssignmentResponse)
def create_assignment(
    request: AssignmentCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not is_teacher(current_user) and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only teachers can create assignments")

    assignment = Assignment(
        title=request.title,
        description=request.description,
        teacher_id=current_user["user_id"],
        due_date=request.due_date
    )
    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return AssignmentResponse(
        id=assignment.id,
        title=assignment.title,
        description=assignment.description,
        teacher_id=assignment.teacher_id,
        due_date=assignment.due_date,
        created_at=assignment.created_at,
        updated_at=assignment.updated_at
    )

@app.get("/assignments", response_model=List[AssignmentResponse])
def list_assignments(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Assignment)

    assignments = query.order_by(Assignment.created_at.desc()).all()

    return [
        AssignmentResponse(
            id=a.id,
            title=a.title,
            description=a.description,
            teacher_id=a.teacher_id,
            due_date=a.due_date,
            created_at=a.created_at,
            updated_at=a.updated_at
        ) for a in assignments
    ]

@app.get("/assignments/{assignment_id}", response_model=AssignmentResponse)
def get_assignment(
    assignment_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    return AssignmentResponse(
        id=assignment.id,
        title=assignment.title,
        description=assignment.description,
        teacher_id=assignment.teacher_id,
        due_date=assignment.due_date,
        created_at=assignment.created_at,
        updated_at=assignment.updated_at
    )

@app.put("/assignments/{assignment_id}", response_model=AssignmentResponse)
def update_assignment(
    assignment_id: str,
    request: AssignmentCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    if assignment.teacher_id != current_user["user_id"] and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only the assignment creator or admin can update it")

    assignment.title = request.title
    assignment.description = request.description
    assignment.due_date = request.due_date
    assignment.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(assignment)

    return AssignmentResponse(
        id=assignment.id,
        title=assignment.title,
        description=assignment.description,
        teacher_id=assignment.teacher_id,
        due_date=assignment.due_date,
        created_at=assignment.created_at,
        updated_at=assignment.updated_at
    )

@app.delete("/assignments/{assignment_id}")
def delete_assignment(
    assignment_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    if assignment.teacher_id != current_user["user_id"] and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only the assignment creator or admin can delete it")

    # Delete associated submissions and resources
    db.query(AssignmentSubmission).filter(AssignmentSubmission.assignment_id == assignment_id).delete()
    db.query(AssignmentResource).filter(AssignmentResource.assignment_id == assignment_id).delete()
    db.delete(assignment)
    db.commit()

    return {"message": "Assignment deleted successfully"}

# Assignment Submissions

@app.post("/assignments/{assignment_id}/submissions", response_model=AssignmentSubmissionResponse)
async def submit_assignment(
    assignment_id: str,
    submission_type: str = Form(...),
    submission_content: str = Form(None),
    file: UploadFile = File(None),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if assignment exists
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    # Check if user already submitted
    existing = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.assignment_id == assignment_id,
        AssignmentSubmission.student_id == current_user["user_id"]
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="You have already submitted this assignment")

    if submission_type == "file" and file:
        # Upload file to resource service
        resource_id = upload_file_to_resource_service(file, f"Assignment submission for {assignment.title}", uploaded_by=current_user["user_id"])
        submission_content = resource_id
    elif submission_type == "link":
        if not submission_content:
            raise HTTPException(status_code=400, detail="URL is required for link submissions")
    else:
        raise HTTPException(status_code=400, detail="Invalid submission type")

    submission = AssignmentSubmission(
        assignment_id=assignment_id,
        student_id=current_user["user_id"],
        submission_type=submission_type,
        submission_content=submission_content,
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    return AssignmentSubmissionResponse(
        id=submission.id,
        assignment_id=submission.assignment_id,
        student_id=submission.student_id,
        student_name=None,  # Will be populated when fetching submissions
        group_id=submission.group_id,
        group_name=None,  # Will be populated when fetching submissions
        submission_type=submission.submission_type,
        submission_content=submission.submission_content,
        submitted_at=submission.submitted_at,
        grade=submission.grade,
        feedback=submission.feedback
    )

@app.get("/assignments/{assignment_id}/submissions", response_model=List[AssignmentSubmissionResponse])
def get_assignment_submissions(
    assignment_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    # Only teacher who created the assignment or admin can view all submissions
    if assignment.teacher_id != current_user["user_id"] and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only the assignment teacher can view submissions")

    submissions = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.assignment_id == assignment_id
    ).order_by(AssignmentSubmission.submitted_at).all()

    result = []
    for s in submissions:
        student_name = None
        group_name = None
        
        # Fetch student name if student_id exists
        if s.student_id:
            try:
                response = requests.get(f"{AUTH_SERVICE_URL}/users/{s.student_id}")
                if response.status_code == 200:
                    user_data = response.json()
                    student_name = user_data.get("fullName") or user_data.get("username")
            except:
                pass  # If auth service is unavailable, continue without name
        
        # Fetch group name if group_id exists
        if s.group_id:
            try:
                response = requests.get(f"{GROUP_SERVICE_URL}/groups/{s.group_id}")
                if response.status_code == 200:
                    group_data = response.json()
                    group_name = group_data.get("name")
            except:
                pass  # If group service is unavailable, continue without name
        
        result.append(AssignmentSubmissionResponse(
            id=s.id,
            assignment_id=s.assignment_id,
            student_id=s.student_id,
            student_name=student_name,
            group_id=s.group_id,
            group_name=group_name,
            submission_type=s.submission_type,
            submission_content=s.submission_content,
            submitted_at=s.submitted_at,
            grade=s.grade,
            feedback=s.feedback
        ))
    
    return result

@app.get("/my-submissions", response_model=List[AssignmentSubmissionResponse])
def get_my_submissions(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    print(f"DEBUG: Getting all submissions for user {current_user.get('user_id')}")

    submissions = []

    # Get individual submissions
    individual_submissions = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.student_id == current_user["user_id"]
    ).all()
    
    print(f"DEBUG: Found {len(individual_submissions)} individual submissions")
    
    for submission in individual_submissions:
        submissions.append(AssignmentSubmissionResponse(
            id=submission.id,
            assignment_id=submission.assignment_id,
            student_id=submission.student_id,
            student_name=None,  # Will be populated when needed
            group_id=submission.group_id,
            group_name=None,  # Will be populated when needed
            submission_type=submission.submission_type,
            submission_content=submission.submission_content,
            submitted_at=submission.submitted_at,
            grade=submission.grade,
            feedback=submission.feedback
        ))

    # Get group submissions where user is a member
    try:
        print(f"DEBUG: Calling group service for user groups")
        response = requests.get(
            f"{GROUP_SERVICE_URL}/groups/my",
            headers={"Authorization": f"Bearer {current_user.get('token', '')}"}
        )
        if response.status_code == 200:
            user_groups = response.json()
            user_group_ids = [group["id"] for group in user_groups]
            print(f"DEBUG: User is member of groups: {user_group_ids}")

            # Get group submissions
            group_submissions = db.query(AssignmentSubmission).filter(
                AssignmentSubmission.group_id.in_(user_group_ids)
            ).all()
            
            print(f"DEBUG: Found {len(group_submissions)} group submissions")
            
            for submission in group_submissions:
                submissions.append(AssignmentSubmissionResponse(
                    id=submission.id,
                    assignment_id=submission.assignment_id,
                    student_id=submission.student_id,
                    student_name=None,  # Will be populated when needed
                    group_id=submission.group_id,
                    group_name=None,  # Will be populated when needed
                    submission_type=submission.submission_type,
                    submission_content=submission.submission_content,
                    submitted_at=submission.submitted_at,
                    grade=submission.grade,
                    feedback=submission.feedback
                ))
    except Exception as e:
        print(f"DEBUG: Error getting group submissions: {e}")

    print(f"DEBUG: Returning {len(submissions)} total submissions")
    return submissions

@app.get("/assignments/{assignment_id}/my-submission", response_model=AssignmentSubmissionResponse)
def get_my_submission(
    assignment_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    print(f"DEBUG: Getting submission for assignment {assignment_id} by user {current_user.get('user_id')}")

    # First, try to find individual submission
    submission = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.assignment_id == assignment_id,
        AssignmentSubmission.student_id == current_user["user_id"]
    ).first()

    if submission:
        print(f"DEBUG: Found individual submission: {submission.id}")
        return AssignmentSubmissionResponse(
            id=submission.id,
            assignment_id=submission.assignment_id,
            student_id=submission.student_id,
            student_name=None,  # Will be populated when needed
            group_id=submission.group_id,
            group_name=None,  # Will be populated when needed
            submission_type=submission.submission_type,
            submission_content=submission.submission_content,
            submitted_at=submission.submitted_at,
            grade=submission.grade,
            feedback=submission.feedback
        )

    # If no individual submission, check for group submissions
    # Get user's groups from group service
    print(f"DEBUG: No individual submission found, checking group submissions")
    try:
        print(f"DEBUG: Calling group service with token: {current_user.get('token', '')[:20]}...")
        response = requests.get(
            f"{GROUP_SERVICE_URL}/groups/my",
            headers={"Authorization": f"Bearer {current_user.get('token', '')}"}
        )
        print(f"DEBUG: Group service response status: {response.status_code}")
        if response.status_code == 200:
            user_groups = response.json()
            print(f"DEBUG: User groups: {user_groups}")
            user_group_ids = [group["id"] for group in user_groups]
            print(f"DEBUG: User group IDs: {user_group_ids}")

            # Check if any of user's groups submitted this assignment
            submission = db.query(AssignmentSubmission).filter(
                AssignmentSubmission.assignment_id == assignment_id,
                AssignmentSubmission.group_id.in_(user_group_ids)
            ).first()

            print(f"DEBUG: Group submission query result: {submission is not None}")
            if submission:
                print(f"DEBUG: Found group submission: {submission.id}, group_id: {submission.group_id}")
                return AssignmentSubmissionResponse(
                    id=submission.id,
                    assignment_id=submission.assignment_id,
                    student_id=submission.student_id,
                    student_name=None,  # Will be populated when needed
                    group_id=submission.group_id,
                    group_name=None,  # Will be populated when needed
                    submission_type=submission.submission_type,
                    submission_content=submission.submission_content,
                    submitted_at=submission.submitted_at,
                    grade=submission.grade,
                    feedback=submission.feedback
                )
        else:
            print(f"DEBUG: Group service call failed with status {response.status_code}")
    except Exception as e:
        print(f"DEBUG: Error calling group service: {e}")
        # If group service is unavailable, just continue without group check
        pass

    print(f"DEBUG: No submission found")
    raise HTTPException(status_code=404, detail="No submission found")

@app.put("/submissions/{submission_id}/grade")
def grade_submission(
    submission_id: str,
    request: GradeSubmissionRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    submission = db.query(AssignmentSubmission).filter(AssignmentSubmission.id == submission_id).first()
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")

    # Check if current user is the teacher for this assignment
    assignment = db.query(Assignment).filter(Assignment.id == submission.assignment_id).first()
    if assignment.teacher_id != current_user["user_id"] and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only the assignment teacher can grade submissions")

    submission.grade = request.grade
    submission.feedback = request.feedback
    db.commit()

    return {"message": "Submission graded successfully"}

# Assignment Resources

@app.post("/assignments/{assignment_id}/resources", response_model=AssignmentResourceResponse)
async def add_assignment_resource(
    assignment_id: str,
    resource_type: str = Form(...),
    resource_name: str = Form(...),
    resource_content: str = Form(None),
    file: UploadFile = File(None),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    if assignment.teacher_id != current_user["user_id"] and not is_admin(current_user):
        raise HTTPException(status_code=403, detail="Only the assignment teacher can add resources")

    if resource_type == "file" and file:
        # Upload file to resource service
        resource_id = upload_file_to_resource_service(file, resource_name or file.filename, uploaded_by=current_user["user_id"])
        resource_content = resource_id
        resource_name = resource_name or file.filename
    elif resource_type == "link":
        if not resource_content:
            raise HTTPException(status_code=400, detail="URL is required for link resources")
    else:
        raise HTTPException(status_code=400, detail="Invalid resource type")

    resource = AssignmentResource(
        assignment_id=assignment_id,
        resource_type=resource_type,
        resource_content=resource_content,
        resource_name=resource_name,
        uploaded_by=current_user["user_id"]
    )
    db.add(resource)
    db.commit()
    db.refresh(resource)

    return AssignmentResourceResponse(
        id=resource.id,
        assignment_id=resource.assignment_id,
        resource_type=resource.resource_type,
        resource_content=resource.resource_content,
        resource_name=resource.resource_name,
        uploaded_by=resource.uploaded_by,
        created_at=resource.created_at
    )

@app.get("/assignments/{assignment_id}/resources", response_model=List[AssignmentResourceResponse])
def get_assignment_resources(
    assignment_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resources = db.query(AssignmentResource).filter(
        AssignmentResource.assignment_id == assignment_id
    ).order_by(AssignmentResource.created_at).all()

    return [
        AssignmentResourceResponse(
            id=r.id,
            assignment_id=r.assignment_id,
            resource_type=r.resource_type,
            resource_content=r.resource_content,
            resource_name=r.resource_name,
            uploaded_by=r.uploaded_by,
            created_at=r.created_at
        ) for r in resources
    ]

@app.delete("/resources/{resource_id}")
def delete_assignment_resource(
    resource_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(AssignmentResource).filter(AssignmentResource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    # Check if current user uploaded the resource or is the assignment teacher
    assignment = db.query(Assignment).filter(Assignment.id == resource.assignment_id).first()
    if (resource.uploaded_by != current_user["user_id"] and
        assignment.teacher_id != current_user["user_id"] and
        not is_admin(current_user)):
        raise HTTPException(status_code=403, detail="You don't have permission to delete this resource")

    db.delete(resource)
    db.commit()

    return {"message": "Resource deleted successfully"}

@app.get("/submissions/files/{filename}")
@app.get("/submissions/files/{resource_id}")
async def get_submission_file(resource_id: str, current_user: dict = Depends(get_current_user)):
    """Serve or proxy file downloads for assignment submissions"""
    # Check if resource_id looks like a file path (backward compatibility)
    if resource_id.startswith("uploads/"):
        # This is an old file path, serve it directly
        file_path = Path(resource_id)
        if not file_path.exists():
            raise HTTPException(status_code=404, detail="File not found")
        return FileResponse(path=file_path, filename=file_path.name)
    else:
        # This is a resource ID, proxy to resource service
        try:
            response = requests.get(f"{RESOURCE_SERVICE_URL}/resources/{resource_id}", stream=True)

            if response.status_code == 200:
                # Return the file response from resource service
                from fastapi.responses import StreamingResponse
                return StreamingResponse(
                    response.iter_content(chunk_size=8192),
                    media_type=response.headers.get('content-type', 'application/octet-stream'),
                    headers={"Content-Disposition": response.headers.get('content-disposition', f'attachment; filename="{resource_id}"')}
                )
            else:
                raise HTTPException(status_code=response.status_code, detail="File not found in resource service")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error retrieving file: {str(e)}")

@app.get("/resources/files/{resource_id}")
async def get_assignment_resource_file(resource_id: str, current_user: dict = Depends(get_current_user)):
    """Serve or proxy file downloads for assignment resources"""
    # Check if resource_id looks like a file path (backward compatibility)
    if resource_id.startswith("uploads/"):
        # This is an old file path, serve it directly
        file_path = Path(resource_id)
        if not file_path.exists():
            raise HTTPException(status_code=404, detail="File not found")
        return FileResponse(path=file_path, filename=file_path.name)
    else:
        # This is a resource ID, proxy to resource service
        try:
            response = requests.get(f"{RESOURCE_SERVICE_URL}/resources/{resource_id}", stream=True)

            if response.status_code == 200:
                # Return the file response from resource service
                from fastapi.responses import StreamingResponse
                return StreamingResponse(
                    response.iter_content(chunk_size=8192),
                    media_type=response.headers.get('content-type', 'application/octet-stream'),
                    headers={"Content-Disposition": response.headers.get('content-disposition', f'attachment; filename="{resource_id}"')}
                )
            else:
                raise HTTPException(status_code=response.status_code, detail="File not found in resource service")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error retrieving file: {str(e)}")
async def submit_group_assignment(
    group_id: str,
    assignment_id: str,
    submission_type: str = Form(...),
    submission_content: str = Form(None),
    file: UploadFile = File(None),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if assignment exists and belongs to the group
    assignment = db.query(Assignment).filter(
        Assignment.id == assignment_id,
        Assignment.group_id == group_id
    ).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found for this group")

    # Check if user is a member of the group (we'll need to call group service for this)
    # For now, we'll assume the user is authorized (this should be enhanced with group membership check)

    # Check if group already submitted
    existing = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.assignment_id == assignment_id,
        AssignmentSubmission.group_id == group_id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="This group has already submitted this assignment")

    if submission_type == "file" and file:
        # Upload file to resource service
        resource_id = upload_file_to_resource_service(file, f"Group assignment submission for {assignment.title}", uploaded_by=current_user["user_id"])
        submission_content = resource_id
    elif submission_type == "link":
        if not submission_content:
            raise HTTPException(status_code=400, detail="URL is required for link submissions")
    else:
        raise HTTPException(status_code=400, detail="Invalid submission type")

    submission = AssignmentSubmission(
        assignment_id=assignment_id,
        group_id=group_id,
        submission_type=submission_type,
        submission_content=submission_content,
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    return AssignmentSubmissionResponse(
        id=submission.id,
        assignment_id=submission.assignment_id,
        student_id=submission.student_id,
        student_name=None,  # Will be populated when needed
        group_id=submission.group_id,
        group_name=None,  # Will be populated when needed
        submission_type=submission.submission_type,
        submission_content=submission.submission_content,
        submitted_at=submission.submitted_at,
        grade=submission.grade,
        feedback=submission.feedback
    )

# Group Assignment Submissions

@app.post("/groups/{group_id}/assignments/{assignment_id}/submit", response_model=AssignmentSubmissionResponse)
async def submit_group_assignment(
    group_id: str,
    assignment_id: str,
    submission_type: str = Form(...),
    submission_content: str = Form(None),
    file: UploadFile = File(None),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    print(f"DEBUG: Submitting assignment {assignment_id} for group {group_id} by user {current_user.get('user_id')}")
    
    # Check if assignment exists
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    print(f"DEBUG: Assignment found: {assignment is not None}")
    if assignment:
        print(f"DEBUG: Assignment details: id={assignment.id}, title={assignment.title}")
    
    if not assignment:
        print(f"DEBUG: Assignment {assignment_id} not found")
        raise HTTPException(status_code=404, detail="Assignment not found")

    # Check if user is a member of the group and has permission to submit (group owner)
    # For now, we'll allow any group member to submit on behalf of the group
    # TODO: Add proper group membership and ownership validation

    # Check if group already submitted this assignment
    existing = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.assignment_id == assignment_id,
        AssignmentSubmission.group_id == group_id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="This group has already submitted this assignment")

    if submission_type == "file" and file:
        # Upload file to resource service
        resource_id = upload_file_to_resource_service(file, f"Group assignment submission for {assignment.title}", uploaded_by=current_user["user_id"])
        submission_content = resource_id
    elif submission_type == "link":
        if not submission_content:
            raise HTTPException(status_code=400, detail="URL is required for link submissions")
    else:
        raise HTTPException(status_code=400, detail="Invalid submission type")

    submission = AssignmentSubmission(
        assignment_id=assignment_id,
        group_id=group_id,
        submission_type=submission_type,
        submission_content=submission_content,
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    return AssignmentSubmissionResponse(
        id=submission.id,
        assignment_id=submission.assignment_id,
        student_id=submission.student_id,
        student_name=None,  # Will be populated when needed
        group_id=submission.group_id,
        group_name=None,  # Will be populated when needed
        submission_type=submission.submission_type,
        submission_content=submission.submission_content,
        submitted_at=submission.submitted_at,
        grade=submission.grade,
        feedback=submission.feedback
    )

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("ASSIGNMENT_SERVICE_PORT", "8006"))
    uvicorn.run(app, host="127.0.0.1", port=port)