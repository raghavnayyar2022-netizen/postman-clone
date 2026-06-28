import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship
from app.database import Base


def gen_uuid():
    return str(uuid.uuid4())


class Collection(Base):
    __tablename__ = "collections"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    folders = relationship(
        "Folder", back_populates="collection", cascade="all, delete-orphan"
    )
    requests = relationship(
        "SavedRequest", back_populates="collection", cascade="all, delete-orphan"
    )


class Folder(Base):
    """Folders allow nesting requests inside a collection (optional per spec)."""

    __tablename__ = "folders"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    collection_id = Column(String, ForeignKey("collections.id"), nullable=False)
    parent_folder_id = Column(String, ForeignKey("folders.id"), nullable=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    collection = relationship("Collection", back_populates="folders")
    parent = relationship("Folder", remote_side=[id], backref="subfolders")
    requests = relationship("SavedRequest", back_populates="folder")
