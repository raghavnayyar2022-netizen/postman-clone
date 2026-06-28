import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Boolean, Integer
from sqlalchemy.orm import relationship
from app.database import Base


def gen_uuid():
    return str(uuid.uuid4())


class Environment(Base):
    __tablename__ = "environments"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    is_active = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    variables = relationship(
        "Variable", back_populates="environment", cascade="all, delete-orphan"
    )


class Variable(Base):
    __tablename__ = "variables"

    id = Column(String, primary_key=True, default=gen_uuid)
    environment_id = Column(String, ForeignKey("environments.id"), nullable=False)
    key = Column(String, nullable=False)
    value = Column(String, nullable=False, default="")
    enabled = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

    environment = relationship("Environment", back_populates="variables")
