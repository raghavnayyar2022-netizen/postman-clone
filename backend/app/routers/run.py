from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.history import HistoryEntry
from app.schemas.run import RunRequestIn, RunResponseOut
from app.services.variables import get_active_variable_map
from app.services.runner import execute_request

router = APIRouter(prefix="/api", tags=["run"])


@router.post("/run", response_model=RunResponseOut)
async def run_request(payload: RunRequestIn, db: Session = Depends(get_db)):
    variables = get_active_variable_map(db, payload.environment_id)

    result = await execute_request(payload, variables)

    history_id = None
    if payload.save_to_history:
        entry = HistoryEntry(
            method=payload.method.upper(),
            url=payload.url,
            params=[p.model_dump() for p in payload.params],
            headers=[h.model_dump() for h in payload.headers],
            body=payload.body.model_dump(),
            auth=payload.auth.model_dump(),
            environment_id=payload.environment_id,
            status_code=result.get("status_code"),
            response_time_ms=result.get("time_ms"),
            response_size_bytes=result.get("size_bytes"),
            response_headers=result.get("headers"),
            response_body=result.get("body"),
            error=result.get("error"),
        )
        db.add(entry)
        db.commit()
        db.refresh(entry)
        history_id = entry.id

    return RunResponseOut(
        ok=result["ok"],
        status_code=result.get("status_code"),
        status_text=result.get("status_text"),
        time_ms=result["time_ms"],
        size_bytes=result["size_bytes"],
        headers=result.get("headers", {}),
        body=result.get("body", ""),
        resolved_url=result.get("resolved_url", ""),
        error=result.get("error"),
        history_id=history_id,
    )
