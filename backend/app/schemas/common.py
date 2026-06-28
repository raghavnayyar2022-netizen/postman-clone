from typing import Optional, List, Literal
from pydantic import BaseModel, Field


class KeyValueItem(BaseModel):
    key: str = ""
    value: str = ""
    enabled: bool = True


class FormDataItem(BaseModel):
    key: str = ""
    value: str = ""
    enabled: bool = True
    type: Literal["text", "file"] = "text"


class RequestBody(BaseModel):
    mode: Literal["none", "raw", "form-data", "x-www-form-urlencoded"] = "none"
    raw: Optional[str] = ""
    rawLanguage: Optional[Literal["json", "text", "xml", "html"]] = "json"
    formData: Optional[List[FormDataItem]] = Field(default_factory=list)
    urlencoded: Optional[List[KeyValueItem]] = Field(default_factory=list)


class RequestAuth(BaseModel):
    type: Literal["none", "bearer", "basic"] = "none"
    token: Optional[str] = ""
    username: Optional[str] = ""
    password: Optional[str] = ""
