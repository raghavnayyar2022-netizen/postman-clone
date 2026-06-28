import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app import models  # noqa: F401 - ensures models are registered before create_all
from app.routers import collections, environments, history, run

app = FastAPI(
    title="API Client Platform (Postman Clone) — Backend",
    description="Proxy/runner backend that executes outbound HTTP requests and "
    "persists collections, environments, and history.",
    version="1.0.0",
)

allowed_origins = os.environ.get("CORS_ORIGINS", "http://localhost:3001").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(collections.router)
app.include_router(environments.router)
app.include_router(history.router)
app.include_router(run.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "postman-clone-backend"}


@app.get("/api/health")
def health():
    return {"status": "healthy"}
