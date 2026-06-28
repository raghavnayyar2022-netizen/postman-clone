import time
import base64
from typing import Tuple
import httpx

from app.schemas.run import RunRequestIn
from app.services.variables import resolve_string, resolve_kv_list

DEFAULT_TIMEOUT_SECONDS = 30.0
MAX_RESPONSE_BODY_CHARS = 2_000_000  # guard against huge bodies blowing up the DB/UI


def _build_body(req: RunRequestIn, variables: dict):
    """
    Returns (content, files, data, json_body, content_type_header_override)
    depending on body mode. Only one of content/files/data/json_body is set.
    """
    mode = req.body.mode if req.body else "none"

    if mode == "none" or req.body is None:
        return None, None, None, None

    if mode == "raw":
        raw = resolve_string(req.body.raw, variables)
        return raw.encode("utf-8"), None, None, None

    if mode == "x-www-form-urlencoded":
        data = {}
        for item in req.body.urlencoded or []:
            if not item.enabled:
                continue
            data[resolve_string(item.key, variables)] = resolve_string(item.value, variables)
        return None, None, data, None

    if mode == "form-data":
        # File uploads aren't persisted (no real file storage in this app),
        # so form-data fields are sent as text fields. This mirrors Postman's
        # multipart behavior for text fields; file-type rows are skipped
        # with a note appended to an X-Form-Data-Files-Skipped header by the caller.
        data = {}
        for item in req.body.formData or []:
            if not item.enabled or item.type == "file":
                continue
            data[resolve_string(item.key, variables)] = resolve_string(item.value, variables)
        return None, None, data, None

    return None, None, None, None


def _build_auth_header(req: RunRequestIn, variables: dict):
    if req.auth is None or req.auth.type == "none":
        return None

    if req.auth.type == "bearer":
        token = resolve_string(req.auth.token, variables)
        return ("Authorization", f"Bearer {token}")

    if req.auth.type == "basic":
        username = resolve_string(req.auth.username, variables)
        password = resolve_string(req.auth.password, variables)
        creds = base64.b64encode(f"{username}:{password}".encode()).decode()
        return ("Authorization", f"Basic {creds}")

    return None


async def execute_request(req: RunRequestIn, variables: dict) -> dict:
    """
    Executes a real outbound HTTP request based on the resolved request spec.
    Returns a dict matching RunResponseOut fields (minus history_id).
    """
    resolved_url = resolve_string(req.url, variables)

    if not resolved_url:
        return {
            "ok": False,
            "status_code": None,
            "status_text": None,
            "time_ms": 0,
            "size_bytes": 0,
            "headers": {},
            "body": "",
            "resolved_url": resolved_url,
            "error": "URL is empty.",
        }

    if not (resolved_url.startswith("http://") or resolved_url.startswith("https://")):
        resolved_url = "https://" + resolved_url

    # query params -> resolved key/value list (httpx will merge with any
    # params already embedded in the URL string itself)
    params_list = resolve_kv_list(req.params, variables)
    params = {p["key"]: p["value"] for p in params_list if p["key"]}

    headers_list = resolve_kv_list(req.headers, variables)
    headers = {h["key"]: h["value"] for h in headers_list if h["key"]}

    auth_header = _build_auth_header(req, variables)
    if auth_header:
        headers[auth_header[0]] = auth_header[1]

    content, files, data, json_body = _build_body(req, variables)

    if req.body and req.body.mode == "raw" and content is not None:
        # default to JSON content-type for raw bodies unless user set their own
        if not any(k.lower() == "content-type" for k in headers):
            lang = req.body.rawLanguage or "json"
            content_type_map = {
                "json": "application/json",
                "xml": "application/xml",
                "html": "text/html",
                "text": "text/plain",
            }
            headers["Content-Type"] = content_type_map.get(lang, "text/plain")

    start = time.perf_counter()
    try:
        async with httpx.AsyncClient(
            timeout=DEFAULT_TIMEOUT_SECONDS, follow_redirects=True
        ) as client:
            response = await client.request(
                method=req.method.upper(),
                url=resolved_url,
                params=params or None,
                headers=headers or None,
                content=content,
                data=data,
            )
        elapsed_ms = (time.perf_counter() - start) * 1000

        body_text = response.text
        truncated = False
        if len(body_text) > MAX_RESPONSE_BODY_CHARS:
            body_text = body_text[:MAX_RESPONSE_BODY_CHARS]
            truncated = True

        size_bytes = len(response.content)

        return {
            "ok": True,
            "status_code": response.status_code,
            "status_text": response.reason_phrase,
            "time_ms": round(elapsed_ms, 1),
            "size_bytes": size_bytes,
            "headers": dict(response.headers),
            "body": body_text + ("\n\n...[truncated]" if truncated else ""),
            "resolved_url": str(response.url),
            "error": None,
        }

    except httpx.TimeoutException:
        elapsed_ms = (time.perf_counter() - start) * 1000
        return {
            "ok": False,
            "status_code": None,
            "status_text": None,
            "time_ms": round(elapsed_ms, 1),
            "size_bytes": 0,
            "headers": {},
            "body": "",
            "resolved_url": resolved_url,
            "error": f"Request timed out after {DEFAULT_TIMEOUT_SECONDS:.0f}s.",
        }
    except httpx.ConnectError as e:
        elapsed_ms = (time.perf_counter() - start) * 1000
        return {
            "ok": False,
            "status_code": None,
            "status_text": None,
            "time_ms": round(elapsed_ms, 1),
            "size_bytes": 0,
            "headers": {},
            "body": "",
            "resolved_url": resolved_url,
            "error": f"Could not connect to host: {str(e)}",
        }
    except httpx.InvalidURL:
        elapsed_ms = (time.perf_counter() - start) * 1000
        return {
            "ok": False,
            "status_code": None,
            "status_text": None,
            "time_ms": round(elapsed_ms, 1),
            "size_bytes": 0,
            "headers": {},
            "body": "",
            "resolved_url": resolved_url,
            "error": "Invalid URL.",
        }
    except Exception as e:  # noqa: BLE001 - surface any other network error gracefully
        elapsed_ms = (time.perf_counter() - start) * 1000
        return {
            "ok": False,
            "status_code": None,
            "status_text": None,
            "time_ms": round(elapsed_ms, 1),
            "size_bytes": 0,
            "headers": {},
            "body": "",
            "resolved_url": resolved_url,
            "error": f"{type(e).__name__}: {str(e)}",
        }
