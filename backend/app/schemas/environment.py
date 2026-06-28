from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel


class VariableOut(BaseModel):
    id: str
    key: str
    value: str
    enabled: bool = True
    sort_order: int = 0

    class Config:
        from_attributes = True


class VariableIn(BaseModel):
    key: str = ""
    value: str = ""
    enabled: bool = True


class EnvironmentOut(BaseModel):
    id: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
    variables: List[VariableOut] = []

    class Config:
        from_attributes = True


class EnvironmentCreate(BaseModel):
    name: str
    variables: List[VariableIn] = []


class EnvironmentUpdate(BaseModel):
    name: Optional[str] = None
    is_active: Optional[bool] = None
    variables: Optional[List[VariableIn]] = None
