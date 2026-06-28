import re
from typing import Optional
from sqlalchemy.orm import Session
from app.models.environment import Environment

VAR_PATTERN = re.compile(r"\{\{\s*([a-zA-Z0-9_.\-]+)\s*\}\}")


def get_active_variable_map(db: Session, environment_id: Optional[str]) -> dict:
    """
    Build a key->value lookup for an environment. If environment_id is not
    given, falls back to whichever environment is currently marked active.
    """
    env = None
    if environment_id:
        env = db.query(Environment).filter(Environment.id == environment_id).first()
    if env is None:
        env = db.query(Environment).filter(Environment.is_active == True).first()  # noqa: E712

    if env is None:
        return {}

    return {v.key: v.value for v in env.variables if v.enabled and v.key}


def resolve_string(value: Optional[str], variables: dict) -> str:
    if not value:
        return value or ""

    def _replace(match):
        key = match.group(1)
        return variables.get(key, match.group(0))  # leave unresolved {{x}} as-is

    return VAR_PATTERN.sub(_replace, value)


def resolve_kv_list(items, variables: dict):
    """Resolves key/value pairs (params, headers) in place, skipping disabled rows."""
    resolved = []
    for item in items:
        if not item.enabled:
            continue
        resolved.append(
            {
                "key": resolve_string(item.key, variables),
                "value": resolve_string(item.value, variables),
            }
        )
    return resolved
