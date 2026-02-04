from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import Base, engine
from models import ForumThread, ForumReply
from schemas import ForumThreadCreate, ForumThreadResponse, ForumReplyCreate, ForumReplyResponse
from dependencies import get_current_user, get_db
from fastapi.security import OAuth2PasswordBearer
import requests
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="TeamMind Forum Service", openapi_tags=[{"name": "forums", "description": "Forum operations"}])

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

@app.post("/forums", response_model=ForumThreadResponse)
def create_thread(
    request: ForumThreadCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    thread = ForumThread(
        title=request.title,
        content=request.content,
        author_id=current_user["user_id"]
    )
    db.add(thread)
    db.commit()
    db.refresh(thread)

    return ForumThreadResponse(
        id=thread.id,
        title=thread.title,
        content=thread.content,
        author_id=thread.author_id,
        created_at=thread.created_at,
        updated_at=thread.updated_at,
        reply_count=0
    )
@app.delete("/forums/{thread_id}")
def delete_thread(
    thread_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    thread = db.query(ForumThread).filter(ForumThread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    if thread.author_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="You can only delete your own posts")
    # Delete all replies to this thread
    db.query(ForumReply).filter(ForumReply.thread_id == thread_id).delete()
    db.delete(thread)
    db.commit()
    return {"message": "Thread deleted successfully"}
@app.get("/forums", response_model=list[ForumThreadResponse])
def list_threads(db: Session = Depends(get_db)):
    threads = db.query(ForumThread).order_by(ForumThread.created_at.desc()).all()
    result = []
    for t in threads:
        reply_count = db.query(ForumReply).filter(ForumReply.thread_id == t.id).count()
        result.append(ForumThreadResponse(
            id=t.id,
            title=t.title,
            content=t.content,
            author_id=t.author_id,
            created_at=t.created_at,
            updated_at=t.updated_at,
            reply_count=reply_count
        ))
    return result

@app.get("/forums/{thread_id}", response_model=ForumThreadResponse)
def get_thread(thread_id: str, db: Session = Depends(get_db)):
    thread = db.query(ForumThread).filter(ForumThread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")

    reply_count = db.query(ForumReply).filter(ForumReply.thread_id == thread_id).count()
    return ForumThreadResponse(
        id=thread.id,
        title=thread.title,
        content=thread.content,
        author_id=thread.author_id,
        created_at=thread.created_at,
        updated_at=thread.updated_at,
        reply_count=reply_count
    )

@app.get("/forums/{thread_id}/replies", response_model=list[ForumReplyResponse])
def get_replies(thread_id: str, db: Session = Depends(get_db)):
    replies = db.query(ForumReply).filter(ForumReply.thread_id == thread_id).order_by(ForumReply.created_at).all()
    return [
        ForumReplyResponse(
            id=r.id,
            thread_id=r.thread_id,
            content=r.content,
            author_id=r.author_id,
            created_at=r.created_at
        ) for r in replies
    ]

@app.post("/forums/{thread_id}/replies", response_model=ForumReplyResponse)
def create_reply(
    thread_id: str,
    request: ForumReplyCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if thread exists
    thread = db.query(ForumThread).filter(ForumThread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")

    reply = ForumReply(
        thread_id=thread_id,
        content=request.content,
        author_id=current_user["user_id"]
    )
    db.add(reply)
    db.commit()
    db.refresh(reply)


    # Notify all participants (author and all repliers except the current replier)
    try:
        participant_ids = set([thread.author_id])
        # Get all unique user_ids who replied (except the current replier)
        for r in db.query(ForumReply).filter(ForumReply.thread_id == thread_id):
            if r.author_id != current_user["user_id"]:
                participant_ids.add(r.author_id)
        for user_id in participant_ids:
            if user_id != current_user["user_id"]:
                # Notification service removed
                pass
    except Exception:
        pass  # Ignore if notification service is down

    return ForumReplyResponse(
        id=reply.id,
        thread_id=reply.thread_id,
        content=reply.content,
        author_id=reply.author_id,
        created_at=reply.created_at
    )

from fastapi.openapi.utils import get_openapi

def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    openapi_schema = get_openapi(
        title="TeamMind Forum Service",
        version="1.0.0",
        routes=app.routes,
    )
    openapi_schema["components"]["securitySchemes"] = {
        "BearerAuth": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT"
        }
    }
    # Make it apply to all endpoints
    for path in openapi_schema["paths"].values():
        for method in path.values():
            method.setdefault("security", [{"BearerAuth": []}])
    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("FORUM_SERVICE_PORT", "8003"))
    uvicorn.run(app, host="127.0.0.1", port=port)