from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel
from app.schemas.common import KeyValueItem, RequestBody, RequestAuth


class RunRequestIn(BaseModel):
    method: str = "GET"
    url: str = ""
    params: List[KeyValueItem] = []
    headers: List[KeyValueItem] = []
    body: RequestBody = RequestBody()
    auth: RequestAuth = RequestAuth()
    environment_id: Optional[str] = None
    save_to_history: bool = True


class RunResponseOut(BaseModel):
    ok: bool
    status_code: Optional[int] = None
    status_text: Optional[str] = None
    time_ms: float
    size_bytes: int
    headers: Dict[str, str] = {}
    body: str = ""
    resolved_url: str = ""
    error: Optional[str] = None
    history_id: Optional[str] = None


class HistoryEntryOut(BaseModel):
    id: str
    method: str
    url: str
    params: List[KeyValueItem] = []
    headers: List[KeyValueItem] = []
    body: RequestBody
    auth: RequestAuth
    environment_id: Optional[str] = None
    status_code: Optional[int] = None
    response_time_ms: Optional[float] = None
    response_size_bytes: Optional[int] = None
    response_headers: Optional[Dict[str, Any]] = None
    response_body: Optional[str] = None
    error: Optional[str] = None
    sent_at: datetime

    class Config:
        from_attributes = True
