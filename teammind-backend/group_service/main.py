from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import Base, engine  # removed the dot
from models import Group, GroupMember, Task
from schemas import GroupCreateRequest, GroupResponse, GroupMemberResponse, TaskCreateRequest, TaskResponse, GroupJoinRequest
from dependencies import get_current_user, get_db
from fastapi.security import OAuth2PasswordBearer
import requests
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="TeamMind Group Service",openapi_tags=[{"name": "groups", "description": "Group operations"}])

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

@app.post("/groups", response_model=GroupResponse)
def create_group(
    request: GroupCreateRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    import secrets
    join_code = secrets.token_hex(4).upper()
    group = Group(
        name=request.name,
        description=request.description,
        creator_id=current_user["user_id"],
        join_code=join_code
    )
    db.add(group)
    db.commit()
    db.refresh(group)

    # Auto-add creator as admin
    member = GroupMember(
        group_id=group.id,
        user_id=current_user["user_id"],
        role="admin"
    )
    db.add(member)
    db.commit()

    return GroupResponse(
        id=group.id,
        name=group.name,
        description=group.description,
        creator_id=group.creator_id,
        join_code=group.join_code,
        member_count=1,
        created_at=group.created_at
    )

@app.get("/groups", response_model=list[GroupResponse])
def list_groups(db: Session = Depends(get_db)):
    groups = db.query(Group).all()
    result = []
    for g in groups:
        count = db.query(GroupMember).filter(GroupMember.group_id == g.id).count()
        result.append(GroupResponse(
            id=g.id,
            name=g.name,
            description=g.description,
            creator_id=g.creator_id,
            join_code=g.join_code,
            member_count=count,
            created_at=g.created_at
        ))
    return result

@app.get("/groups/my", response_model=list[GroupResponse])
def get_my_groups(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    groups = db.query(Group).join(GroupMember).filter(GroupMember.user_id == current_user["user_id"]).all()
    result = []
    for g in groups:
        count = db.query(GroupMember).filter(GroupMember.group_id == g.id).count()
        result.append(GroupResponse(
            id=g.id,
            name=g.name,
            description=g.description,
            creator_id=g.creator_id,
            join_code=g.join_code,
            member_count=count,
            created_at=g.created_at
        ))
    return result

@app.post("/groups/join")
def join_group(
    request: GroupJoinRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    group = db.query(Group).filter(Group.join_code == request.code).first()
    if not group:
        raise HTTPException(status_code=404, detail="Invalid group code")

    # Check if already member
    existing = db.query(GroupMember).filter(
        GroupMember.group_id == group.id,
        GroupMember.user_id == current_user["user_id"]
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already a member of this group")

    member = GroupMember(group_id=group.id, user_id=current_user["user_id"], role="member")
    db.add(member)
    db.commit()

    return {"message": "Joined group successfully"}

@app.get("/groups/{groupId}", response_model=GroupResponse)
def get_group(groupId: str, current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    group = db.query(Group).filter(Group.id == groupId).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    return GroupResponse(
        id=group.id,
        name=group.name,
        description=group.description,
        creator_id=group.creator_id,
        join_code=group.join_code,
        member_count=db.query(GroupMember).filter(GroupMember.group_id == group.id).count(),
        created_at=group.created_at
    )

@app.put("/groups/{groupId}", response_model=GroupResponse)
def update_group(
    groupId: str,
    request: GroupCreateRequest,  # reuse for name and description
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if group exists
    group = db.query(Group).filter(Group.id == groupId).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    # Check if current user is the creator
    if group.creator_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Only group creator can update the group")

    # Update fields
    group.name = request.name
    group.description = request.description
    db.commit()
    db.refresh(group)

    return GroupResponse(
        id=group.id,
        name=group.name,
        description=group.description,
        creator_id=group.creator_id,
        join_code=group.join_code,
        member_count=db.query(GroupMember).filter(GroupMember.group_id == group.id).count(),
        created_at=group.created_at
    )

@app.post("/groups/{groupId}/members")
def add_member(
    groupId: str,
    user_id: str,  # userId to add
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if group exists and current user is admin
    group = db.query(Group).filter(Group.id == groupId).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    membership = db.query(GroupMember).filter(
        GroupMember.group_id == groupId,
        GroupMember.user_id == current_user["user_id"]
    ).first()
    if not membership or membership.role != "admin":
        raise HTTPException(status_code=403, detail="Only group admin can add members")

    new_member = GroupMember(group_id=groupId, user_id=user_id, role="member")
    db.add(new_member)
    db.commit()
    return {"message": "Member added"}

@app.get("/groups/{groupId}/members", response_model=list[GroupMemberResponse])
def list_members(groupId: str, db: Session = Depends(get_db)):
    members = db.query(GroupMember).filter(GroupMember.group_id == groupId).all()
    result = []
    for m in members:
        # Default fallback
        user_id_str = str(m.user_id) if m.user_id else "unknown"
        user_name = f"User {user_id_str[:8]}"
        
        # Try to fetch user details from auth service
        try:
            auth_response = requests.get(f"http://localhost:8001/users/{m.user_id}", timeout=5)
            if auth_response.status_code == 200:
                user_data = auth_response.json()
                full_name = user_data.get("fullName")
                if full_name and full_name.strip():
                    user_name = full_name
        except Exception as e:
            # Keep the default user_name
            pass
        
        result.append(GroupMemberResponse(
            userId=str(m.user_id) if m.user_id else "unknown",
            groupId=m.group_id,
            role=m.role,
            joinedAt=m.joined_at,
            userName=user_name
        ))
    return result

# Task endpoints
@app.post("/groups/{groupId}/tasks", response_model=TaskResponse)
def create_task(
    groupId: str,
    request: TaskCreateRequest,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if group exists and user is the group owner (creator)
    group = db.query(Group).filter(Group.id == groupId).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
        # Only group owner or admin can create tasks
        membership = db.query(GroupMember).filter(
            GroupMember.group_id == groupId,
            GroupMember.user_id == current_user["user_id"]
        ).first()
        is_owner = group.creator_id == current_user["user_id"]
        is_admin = membership and membership.role == "admin"
        if not (is_owner or is_admin):
            raise HTTPException(status_code=403, detail="Only group owner or admin can create tasks")

    task = Task(
        group_id=groupId,
        title=request.title,
        description=request.description,
        created_by=current_user["user_id"],
        due_date=request.due_date
    )
    db.add(task)
    db.commit()
    db.refresh(task)

    # Notify group members about new task
    members = db.query(GroupMember).filter(GroupMember.group_id == groupId).all()
    for member in members:
        if member.user_id != current_user["user_id"]:
            try:
                # Notification service removed
                pass
            except:
                pass

    return TaskResponse(
        id=task.id,
        group_id=task.group_id,
        title=task.title,
        description=task.description,
        created_by=task.created_by,
        assigned_to=task.assigned_to,
        due_date=task.due_date,
        status=task.status,
        created_at=task.created_at,
        updated_at=task.updated_at
    )

@app.get("/groups/{groupId}/tasks", response_model=list[TaskResponse])
def list_tasks(groupId: str, db: Session = Depends(get_db)):
    tasks = db.query(Task).filter(Task.group_id == groupId).all()
    return [
        TaskResponse(
            id=t.id,
            group_id=t.group_id,
            title=t.title,
            description=t.description,
            created_by=t.created_by,
            assigned_to=t.assigned_to,
            due_date=t.due_date,
            status=t.status,
            created_at=t.created_at,
            updated_at=t.updated_at
        ) for t in tasks
    ]

@app.get("/groups/tasks/{taskId}", response_model=TaskResponse)
def get_task(taskId: str, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == taskId).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    return TaskResponse(
        id=task.id,
        group_id=task.group_id,
        title=task.title,
        description=task.description,
        created_by=task.created_by,
        assigned_to=task.assigned_to,
        due_date=task.due_date,
        status=task.status,
        created_at=task.created_at,
        updated_at=task.updated_at
    )

@app.post("/groups/{groupId}/tasks/{taskId}/claim")
def claim_task(
    groupId: str,
    taskId: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if task exists and belongs to group
    task = db.query(Task).filter(
        Task.id == taskId,
        Task.group_id == groupId
    ).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Check if user is a member of the group
    membership = db.query(GroupMember).filter(
        GroupMember.group_id == groupId,
        GroupMember.user_id == current_user["user_id"]
    ).first()
    if not membership:
        raise HTTPException(status_code=403, detail="You are not a member of this group")

    # Check if task is already assigned
    if task.assigned_to:
        raise HTTPException(status_code=400, detail="Task is already assigned")

    # Assign task to user and update status
    task.assigned_to = current_user["user_id"]
    task.status = "in_progress"
    db.commit()

    return {"message": "Task claimed successfully"}

@app.delete("/groups/{groupId}")
def delete_group(
    groupId: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if group exists
    group = db.query(Group).filter(Group.id == groupId).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    # Check if current user is the creator
    if group.creator_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Only group creator can delete the group")

    # Delete all members
    db.query(GroupMember).filter(GroupMember.group_id == groupId).delete()
    # Delete all tasks
    db.query(Task).filter(Task.group_id == groupId).delete()
    # Delete the group
    db.delete(group)
    db.commit()

    return {"message": "Group deleted successfully"}

@app.post("/groups/{groupId}/leave")
def leave_group(
    groupId: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if group exists
    group = db.query(Group).filter(Group.id == groupId).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")

    # Check if user is a member
    membership = db.query(GroupMember).filter(
        GroupMember.group_id == groupId,
        GroupMember.user_id == current_user["user_id"]
    ).first()
    if not membership:
        raise HTTPException(status_code=400, detail="You are not a member of this group")

    # If user is the creator, prevent leaving (or allow but transfer ownership? For now, prevent)
    if group.creator_id == current_user["user_id"]:
        raise HTTPException(status_code=400, detail="Group creator cannot leave the group")

    # Remove membership
    db.delete(membership)
    db.commit()

    return {"message": "Left the group successfully"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("GROUP_SERVICE_PORT", "8002"))
    uvicorn.run(app, host="127.0.0.1", port=port)