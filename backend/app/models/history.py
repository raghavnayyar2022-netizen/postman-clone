import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Integer, Text, JSON, Float
from app.database import Base


def gen_uuid():
    return str(uuid.uuid4())


class HistoryEntry(Base):
    """
    A snapshot of a sent request and its response. Independent of
    SavedRequest because history must survive even if the originating
    saved request is later edited or deleted (Postman behaves the same way).
    """

    __tablename__ = "history_entries"

    id = Column(String, primary_key=True, default=gen_uuid)

    method = Column(String, nullable=False)
    url = Column(Text, nullable=False)
    params = Column(JSON, nullable=False, default=list)
    headers = Column(JSON, nullable=False, default=list)
    body = Column(JSON, nullable=False, default=lambda: {"mode": "none"})
    auth = Column(JSON, nullable=False, default=lambda: {"type": "none"})

    environment_id = Column(String, nullable=True)

    # response snapshot
    status_code = Column(Integer, nullable=True)
    response_time_ms = Column(Float, nullable=True)
    response_size_bytes = Column(Integer, nullable=True)
    response_headers = Column(JSON, nullable=True)
    response_body = Column(Text, nullable=True)
    error = Column(Text, nullable=True)

    sent_at = Column(DateTime, default=datetime.utcnow)
