from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel
from app.schemas.common import KeyValueItem, RequestBody, RequestAuth


class SavedRequestOut(BaseModel):
    id: str
    collection_id: str
    folder_id: Optional[str] = None
    name: str
    method: str
    url: str
    params: List[KeyValueItem] = []
    headers: List[KeyValueItem] = []
    body: RequestBody
    auth: RequestAuth
    sort_order: int = 0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SavedRequestCreate(BaseModel):
    name: str = "Untitled Request"
    folder_id: Optional[str] = None
    method: str = "GET"
    url: str = ""
    params: List[KeyValueItem] = []
    headers: List[KeyValueItem] = []
    body: RequestBody = RequestBody()
    auth: RequestAuth = RequestAuth()


class SavedRequestUpdate(BaseModel):
    name: Optional[str] = None
    folder_id: Optional[str] = None
    method: Optional[str] = None
    url: Optional[str] = None
    params: Optional[List[KeyValueItem]] = None
    headers: Optional[List[KeyValueItem]] = None
    body: Optional[RequestBody] = None
    auth: Optional[RequestAuth] = None
    sort_order: Optional[int] = None


class FolderOut(BaseModel):
    id: str
    name: str
    collection_id: str
    parent_folder_id: Optional[str] = None
    sort_order: int = 0

    class Config:
        from_attributes = True


class FolderCreate(BaseModel):
    name: str
    parent_folder_id: Optional[str] = None


class FolderUpdate(BaseModel):
    name: Optional[str] = None
    parent_folder_id: Optional[str] = None
    sort_order: Optional[int] = None


class CollectionOut(BaseModel):
    id: str
    name: str
    description: Optional[str] = ""
    created_at: datetime
    updated_at: datetime
    folders: List[FolderOut] = []
    requests: List[SavedRequestOut] = []

    class Config:
        from_attributes = True


class CollectionListOut(BaseModel):
    """Lightweight version for list views (no nested requests/folders)."""

    id: str
    name: str
    description: Optional[str] = ""
    created_at: datetime
    updated_at: datetime
    request_count: int = 0

    class Config:
        from_attributes = True


class CollectionCreate(BaseModel):
    name: str
    description: Optional[str] = ""


class CollectionUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
