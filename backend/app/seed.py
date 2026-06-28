"""
Seeds the database with sample collections, environments, and history so the
app is immediately usable after first run.

Usage:
    python -m app.seed
"""
from datetime import datetime, timedelta

from app.database import Base, engine, SessionLocal
from app.models.collection import Collection, Folder
from app.models.request import SavedRequest
from app.models.environment import Environment, Variable
from app.models.history import HistoryEntry


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        if db.query(Collection).count() > 0:
            print("Database already has data. Skipping seed.")
            return

        # ---------------- Environments ----------------
        prod_env = Environment(name="Production", is_active=True)
        staging_env = Environment(name="Staging", is_active=False)
        db.add_all([prod_env, staging_env])
        db.flush()

        db.add_all(
            [
                Variable(
                    environment_id=prod_env.id,
                    key="base_url",
                    value="https://jsonplaceholder.typicode.com",
                    sort_order=0,
                ),
                Variable(
                    environment_id=prod_env.id,
                    key="httpbin_url",
                    value="https://httpbin.org",
                    sort_order=1,
                ),
                Variable(
                    environment_id=prod_env.id, key="auth_token", value="demo-token-123", sort_order=2
                ),
                Variable(
                    environment_id=staging_env.id,
                    key="base_url",
                    value="https://jsonplaceholder.typicode.com",
                    sort_order=0,
                ),
                Variable(
                    environment_id=staging_env.id,
                    key="httpbin_url",
                    value="https://httpbin.org",
                    sort_order=1,
                ),
                Variable(
                    environment_id=staging_env.id,
                    key="auth_token",
                    value="staging-token-456",
                    sort_order=2,
                ),
            ]
        )

        # ---------------- Collection 1: JSONPlaceholder ----------------
        collection1 = Collection(
            name="JSONPlaceholder API",
            description="Sample CRUD requests against the free JSONPlaceholder test API.",
        )
        db.add(collection1)
        db.flush()

        posts_folder = Folder(name="Posts", collection_id=collection1.id, sort_order=0)
        users_folder = Folder(name="Users", collection_id=collection1.id, sort_order=1)
        db.add_all([posts_folder, users_folder])
        db.flush()

        db.add_all(
            [
                SavedRequest(
                    collection_id=collection1.id,
                    folder_id=posts_folder.id,
                    name="Get all posts",
                    method="GET",
                    url="{{base_url}}/posts",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    sort_order=0,
                ),
                SavedRequest(
                    collection_id=collection1.id,
                    folder_id=posts_folder.id,
                    name="Get post by ID",
                    method="GET",
                    url="{{base_url}}/posts/1",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    sort_order=1,
                ),
                SavedRequest(
                    collection_id=collection1.id,
                    folder_id=posts_folder.id,
                    name="Create a post",
                    method="POST",
                    url="{{base_url}}/posts",
                    params=[],
                    headers=[{"key": "Content-Type", "value": "application/json", "enabled": True}],
                    body={
                        "mode": "raw",
                        "rawLanguage": "json",
                        "raw": '{\n  "title": "foo",\n  "body": "bar",\n  "userId": 1\n}',
                    },
                    auth={"type": "bearer", "token": "{{auth_token}}"},
                    sort_order=2,
                ),
                SavedRequest(
                    collection_id=collection1.id,
                    folder_id=posts_folder.id,
                    name="Update a post",
                    method="PUT",
                    url="{{base_url}}/posts/1",
                    params=[],
                    headers=[{"key": "Content-Type", "value": "application/json", "enabled": True}],
                    body={
                        "mode": "raw",
                        "rawLanguage": "json",
                        "raw": '{\n  "id": 1,\n  "title": "updated title",\n  "body": "updated body",\n  "userId": 1\n}',
                    },
                    auth={"type": "none"},
                    sort_order=3,
                ),
                SavedRequest(
                    collection_id=collection1.id,
                    folder_id=posts_folder.id,
                    name="Delete a post",
                    method="DELETE",
                    url="{{base_url}}/posts/1",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    sort_order=4,
                ),
                SavedRequest(
                    collection_id=collection1.id,
                    folder_id=users_folder.id,
                    name="Get all users",
                    method="GET",
                    url="{{base_url}}/users",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    sort_order=0,
                ),
                SavedRequest(
                    collection_id=collection1.id,
                    folder_id=users_folder.id,
                    name="Get user's posts (query param)",
                    method="GET",
                    url="{{base_url}}/posts",
                    params=[{"key": "userId", "value": "1", "enabled": True}],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    sort_order=1,
                ),
            ]
        )

        # ---------------- Collection 2: httpbin sandbox ----------------
        collection2 = Collection(
            name="HTTPBin Sandbox",
            description="Requests against httpbin.org for testing headers, auth, and body modes.",
        )
        db.add(collection2)
        db.flush()

        db.add_all(
            [
                SavedRequest(
                    collection_id=collection2.id,
                    name="GET with query params",
                    method="GET",
                    url="{{httpbin_url}}/get",
                    params=[
                        {"key": "search", "value": "postman-clone", "enabled": True},
                        {"key": "page", "value": "1", "enabled": True},
                    ],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    sort_order=0,
                ),
                SavedRequest(
                    collection_id=collection2.id,
                    name="POST raw JSON body",
                    method="POST",
                    url="{{httpbin_url}}/post",
                    params=[],
                    headers=[],
                    body={
                        "mode": "raw",
                        "rawLanguage": "json",
                        "raw": '{\n  "message": "hello from the clone"\n}',
                    },
                    auth={"type": "none"},
                    sort_order=1,
                ),
                SavedRequest(
                    collection_id=collection2.id,
                    name="POST form-urlencoded",
                    method="POST",
                    url="{{httpbin_url}}/post",
                    params=[],
                    headers=[],
                    body={
                        "mode": "x-www-form-urlencoded",
                        "urlencoded": [
                            {"key": "username", "value": "demo", "enabled": True},
                            {"key": "password", "value": "secret", "enabled": True},
                        ],
                    },
                    auth={"type": "none"},
                    sort_order=2,
                ),
                SavedRequest(
                    collection_id=collection2.id,
                    name="Bearer token auth check",
                    method="GET",
                    url="{{httpbin_url}}/bearer",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "bearer", "token": "{{auth_token}}"},
                    sort_order=3,
                ),
                SavedRequest(
                    collection_id=collection2.id,
                    name="Basic auth check",
                    method="GET",
                    url="{{httpbin_url}}/basic-auth/demo/secret",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "basic", "username": "demo", "password": "secret"},
                    sort_order=4,
                ),
                SavedRequest(
                    collection_id=collection2.id,
                    name="Simulated 404",
                    method="GET",
                    url="{{httpbin_url}}/status/404",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    sort_order=5,
                ),
                SavedRequest(
                    collection_id=collection2.id,
                    name="Delayed response (3s)",
                    method="GET",
                    url="{{httpbin_url}}/delay/3",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    sort_order=6,
                ),
            ]
        )

        # ---------------- History (pointing at public test APIs) ----------------
        now = datetime.utcnow()
        db.add_all(
            [
                HistoryEntry(
                    method="GET",
                    url="https://jsonplaceholder.typicode.com/posts/1",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    status_code=200,
                    response_time_ms=187.4,
                    response_size_bytes=292,
                    response_headers={"content-type": "application/json; charset=utf-8"},
                    response_body='{\n  "userId": 1,\n  "id": 1,\n  "title": "sunt aut facere repellat provident occaecati excepturi optio reprehenderit",\n  "body": "quia et suscipit..."\n}',
                    sent_at=now - timedelta(minutes=42),
                ),
                HistoryEntry(
                    method="POST",
                    url="https://httpbin.org/post",
                    params=[],
                    headers=[{"key": "Content-Type", "value": "application/json", "enabled": True}],
                    body={"mode": "raw", "rawLanguage": "json", "raw": '{"message": "hello"}'},
                    auth={"type": "none"},
                    status_code=200,
                    response_time_ms=412.9,
                    response_size_bytes=512,
                    response_headers={"content-type": "application/json"},
                    response_body='{\n  "json": {\n    "message": "hello"\n  },\n  "url": "https://httpbin.org/post"\n}',
                    sent_at=now - timedelta(minutes=30),
                ),
                HistoryEntry(
                    method="GET",
                    url="https://jsonplaceholder.typicode.com/users",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    status_code=200,
                    response_time_ms=201.2,
                    response_size_bytes=5645,
                    response_headers={"content-type": "application/json; charset=utf-8"},
                    response_body="[ ...10 users... ]",
                    sent_at=now - timedelta(minutes=15),
                ),
                HistoryEntry(
                    method="GET",
                    url="https://httpbin.org/status/404",
                    params=[],
                    headers=[],
                    body={"mode": "none"},
                    auth={"type": "none"},
                    status_code=404,
                    response_time_ms=156.0,
                    response_size_bytes=0,
                    response_headers={"content-type": "text/html; charset=utf-8"},
                    response_body="",
                    sent_at=now - timedelta(minutes=5),
                ),
            ]
        )

        db.commit()
        print("Seed complete: 2 environments, 2 collections (10 requests), 4 history entries.")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
