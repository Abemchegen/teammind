from fastapi import Header, HTTPException, Depends
import httpx
from sqlalchemy.orm import Session
from database import SessionLocal

AUTH_SERVICE_URL = "http://127.0.0.1:8001"  # Change if deployed differently

async def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid token format")

    token = authorization.split(" ")[1]

    print(f"[DEBUG] Attempting to validate token with Auth Service at {AUTH_SERVICE_URL}")

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{AUTH_SERVICE_URL}/validate-token",
                params={"token": token},
                timeout=10.0
            )
            print(f"[DEBUG] Response from Auth Service: {response.status_code}")
            print(f"[DEBUG] Response body: {response.text}")

            if response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid or expired token from Auth Service")

            return response.json()

    except httpx.ConnectError as e:
        print(f"[DEBUG] Connection error: Could not connect to Auth Service - {e}")
        raise HTTPException(status_code=401, detail="Unable to reach authentication service")
    except httpx.TimeoutException:
        print(f"[DEBUG] Timeout contacting Auth Service")
        raise HTTPException(status_code=401, detail="Authentication service timeout")
    except Exception as e:
        print(f"[DEBUG] Unexpected error during validation: {str(e)}")
        raise HTTPException(status_code=401, detail="Token validation failed")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()