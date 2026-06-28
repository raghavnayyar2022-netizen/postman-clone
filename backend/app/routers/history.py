from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.history import HistoryEntry
from app.schemas.run import HistoryEntryOut

router = APIRouter(prefix="/api/history", tags=["history"])


@router.get("", response_model=List[HistoryEntryOut])
def list_history(
    limit: int = Query(default=100, le=500), db: Session = Depends(get_db)
):
    entries = (
        db.query(HistoryEntry)
        .order_by(HistoryEntry.sent_at.desc())
        .limit(limit)
        .all()
    )
    return entries


@router.get("/{history_id}", response_model=HistoryEntryOut)
def get_history_entry(history_id: str, db: Session = Depends(get_db)):
    entry = db.query(HistoryEntry).filter(HistoryEntry.id == history_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="History entry not found")
    return entry


@router.delete("/{history_id}", status_code=204)
def delete_history_entry(history_id: str, db: Session = Depends(get_db)):
    entry = db.query(HistoryEntry).filter(HistoryEntry.id == history_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="History entry not found")
    db.delete(entry)
    db.commit()
    return None


@router.delete("", status_code=204)
def clear_history(db: Session = Depends(get_db)):
    db.query(HistoryEntry).delete()
    db.commit()
    return None
