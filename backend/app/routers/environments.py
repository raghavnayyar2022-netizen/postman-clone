from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.environment import Environment, Variable
from app.schemas.environment import EnvironmentOut, EnvironmentCreate, EnvironmentUpdate

router = APIRouter(prefix="/api/environments", tags=["environments"])


def _get_env_or_404(db: Session, env_id: str) -> Environment:
    env = (
        db.query(Environment)
        .options(joinedload(Environment.variables))
        .filter(Environment.id == env_id)
        .first()
    )
    if not env:
        raise HTTPException(status_code=404, detail="Environment not found")
    return env


@router.get("", response_model=List[EnvironmentOut])
def list_environments(db: Session = Depends(get_db)):
    return db.query(Environment).order_by(Environment.created_at.asc()).all()


@router.post("", response_model=EnvironmentOut, status_code=201)
def create_environment(payload: EnvironmentCreate, db: Session = Depends(get_db)):
    env = Environment(name=payload.name)
    db.add(env)
    db.flush()  # get env.id before adding variables

    for i, v in enumerate(payload.variables):
        db.add(
            Variable(
                environment_id=env.id,
                key=v.key,
                value=v.value,
                enabled=v.enabled,
                sort_order=i,
            )
        )
    db.commit()
    db.refresh(env)
    return env


@router.get("/{env_id}", response_model=EnvironmentOut)
def get_environment(env_id: str, db: Session = Depends(get_db)):
    return _get_env_or_404(db, env_id)


@router.patch("/{env_id}", response_model=EnvironmentOut)
def update_environment(
    env_id: str, payload: EnvironmentUpdate, db: Session = Depends(get_db)
):
    env = _get_env_or_404(db, env_id)

    if payload.name is not None:
        env.name = payload.name

    if payload.is_active is True:
        # only one environment may be active at a time
        db.query(Environment).filter(Environment.id != env_id).update(
            {Environment.is_active: False}
        )
        env.is_active = True
    elif payload.is_active is False:
        env.is_active = False

    if payload.variables is not None:
        # replace the full variable set (simplest correct semantics for a
        # key/value editor table that's submitted as a whole each save)
        db.query(Variable).filter(Variable.environment_id == env_id).delete()
        for i, v in enumerate(payload.variables):
            db.add(
                Variable(
                    environment_id=env_id,
                    key=v.key,
                    value=v.value,
                    enabled=v.enabled,
                    sort_order=i,
                )
            )

    db.commit()
    db.refresh(env)
    return env


@router.delete("/{env_id}", status_code=204)
def delete_environment(env_id: str, db: Session = Depends(get_db)):
    env = _get_env_or_404(db, env_id)
    db.delete(env)
    db.commit()
    return None
