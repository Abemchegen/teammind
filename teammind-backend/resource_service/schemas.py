from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ResourceResponse(BaseModel):
    id: str
    task_id: Optional[str]
    uploaded_by: str
    filename: Optional[str]
    original_filename: Optional[str]
    file_size: Optional[str]
    content_type: Optional[str]
    url: Optional[str]
    resource_type: str
    title: str
    description: Optional[str]
    is_public: bool
    uploaded_at: datetime

class ResourceUploadRequest(BaseModel):
    description: Optional[str] = None
    title: str
    is_public: bool = True

class LinkResourceRequest(BaseModel):
    title: str
    url: str
    description: Optional[str] = None
    is_public: bool = True