import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, Text, JSON
from sqlalchemy.orm import relationship
from app.database import Base


def gen_uuid():
    return str(uuid.uuid4())


class SavedRequest(Base):
    """
    A saved request inside a collection (optionally inside a folder).

    Body / params / headers / auth are stored as JSON blobs because their
    *shape* is fixed and known (a typed key-value list, or a typed auth
    object) but the *contents* are arbitrary user data -- modeling each
    header/param row as its own relational table would add joins with no
    real query benefit, since we always read/write the whole request at once.

    params/headers shape:  [{ "key": str, "value": str, "enabled": bool }]
    body shape: { "mode": "none"|"raw"|"form-data"|"x-www-form-urlencoded",
                  "raw": str | null, "rawLanguage": "json"|"text" | null,
                  "formData": [{key, value, enabled, type: "text"|"file"}] | null,
                  "urlencoded": [{key, value, enabled}] | null }
    auth shape: { "type": "none"|"bearer"|"basic",
                  "token": str | null,
                  "username": str | null, "password": str | null }
    """

    __tablename__ = "saved_requests"

    id = Column(String, primary_key=True, default=gen_uuid)
    collection_id = Column(String, ForeignKey("collections.id"), nullable=False)
    folder_id = Column(String, ForeignKey("folders.id"), nullable=True)

    name = Column(String, nullable=False, default="Untitled Request")
    method = Column(String, nullable=False, default="GET")
    url = Column(Text, nullable=False, default="")

    params = Column(JSON, nullable=False, default=list)
    headers = Column(JSON, nullable=False, default=list)
    body = Column(JSON, nullable=False, default=lambda: {"mode": "none"})
    auth = Column(JSON, nullable=False, default=lambda: {"type": "none"})

    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    collection = relationship("Collection", back_populates="requests")
    folder = relationship("Folder", back_populates="requests")
