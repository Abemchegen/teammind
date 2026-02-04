from fastapi import Header, HTTPException, Depends
import httpx
from sqlalchemy.orm import Session
from database import SessionLocal

AUTH_SERVICE_URL = "http://127.0.0.1:8001"
GROUP_SERVICE_URL = "http://127.0.0.1:8002"

async def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid token format")

    token = authorization.split(" ")[1]

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{AUTH_SERVICE_URL}/validate-token",
                params={"token": token},
                timeout=10.0
            )

            if response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid or expired token")

            return response.json()

    except httpx.ConnectError:
        raise HTTPException(status_code=401, detail="Unable to reach authentication service")
    except httpx.TimeoutException:
        raise HTTPException(status_code=401, detail="Authentication service timeout")
    except Exception:
        raise HTTPException(status_code=401, detail="Token validation failed")

async def verify_task_assignment(task_id: str, user_id: str):
    """Verify that the user may upload to the task.

    Rules enforced here:
    - If the task is unassigned: uploads are NOT allowed.
    - If the task is assigned: only the assigned user (claimer) may upload.
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{GROUP_SERVICE_URL}/groups/tasks/{task_id}",
                timeout=10.0
            )

            if response.status_code != 200:
                raise HTTPException(status_code=404, detail="Task not found")

            task = response.json()
            assigned_to = task.get("assigned_to")

            # If task is not yet claimed, disallow uploads
            if not assigned_to:
                raise HTTPException(status_code=403, detail="Task is not claimed; uploads are not allowed")

            # If claimed, only the claimer may upload
            if assigned_to != user_id:
                raise HTTPException(status_code=403, detail="You are not assigned to this task")

            return task

    except httpx.ConnectError:
        raise HTTPException(status_code=500, detail="Unable to reach group service")
    except httpx.TimeoutException:
        raise HTTPException(status_code=500, detail="Group service timeout")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Task verification failed: {str(e)}")