from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.collection import Collection, Folder
from app.models.request import SavedRequest
from app.schemas.collection import (
    CollectionOut,
    CollectionListOut,
    CollectionCreate,
    CollectionUpdate,
    FolderOut,
    FolderCreate,
    FolderUpdate,
    SavedRequestOut,
    SavedRequestCreate,
    SavedRequestUpdate,
)

router = APIRouter(prefix="/api/collections", tags=["collections"])


def _get_collection_or_404(db: Session, collection_id: str) -> Collection:
    collection = (
        db.query(Collection)
        .options(joinedload(Collection.folders), joinedload(Collection.requests))
        .filter(Collection.id == collection_id)
        .first()
    )
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    return collection


@router.get("", response_model=List[CollectionListOut])
def list_collections(db: Session = Depends(get_db)):
    collections = db.query(Collection).order_by(Collection.created_at.asc()).all()
    out = []
    for c in collections:
        out.append(
            CollectionListOut(
                id=c.id,
                name=c.name,
                description=c.description,
                created_at=c.created_at,
                updated_at=c.updated_at,
                request_count=len(c.requests),
            )
        )
    return out


@router.post("", response_model=CollectionOut, status_code=201)
def create_collection(payload: CollectionCreate, db: Session = Depends(get_db)):
    collection = Collection(name=payload.name, description=payload.description or "")
    db.add(collection)
    db.commit()
    db.refresh(collection)
    return collection


@router.get("/{collection_id}", response_model=CollectionOut)
def get_collection(collection_id: str, db: Session = Depends(get_db)):
    return _get_collection_or_404(db, collection_id)


@router.patch("/{collection_id}", response_model=CollectionOut)
def update_collection(
    collection_id: str, payload: CollectionUpdate, db: Session = Depends(get_db)
):
    collection = _get_collection_or_404(db, collection_id)
    if payload.name is not None:
        collection.name = payload.name
    if payload.description is not None:
        collection.description = payload.description
    db.commit()
    db.refresh(collection)
    return collection


@router.delete("/{collection_id}", status_code=204)
def delete_collection(collection_id: str, db: Session = Depends(get_db)):
    collection = _get_collection_or_404(db, collection_id)
    db.delete(collection)
    db.commit()
    return None


# ---- Folders ----


@router.post("/{collection_id}/folders", response_model=FolderOut, status_code=201)
def create_folder(
    collection_id: str, payload: FolderCreate, db: Session = Depends(get_db)
):
    _get_collection_or_404(db, collection_id)
    folder = Folder(
        name=payload.name,
        collection_id=collection_id,
        parent_folder_id=payload.parent_folder_id,
    )
    db.add(folder)
    db.commit()
    db.refresh(folder)
    return folder


@router.patch("/folders/{folder_id}", response_model=FolderOut)
def update_folder(folder_id: str, payload: FolderUpdate, db: Session = Depends(get_db)):
    folder = db.query(Folder).filter(Folder.id == folder_id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    if payload.name is not None:
        folder.name = payload.name
    if payload.parent_folder_id is not None:
        folder.parent_folder_id = payload.parent_folder_id
    if payload.sort_order is not None:
        folder.sort_order = payload.sort_order
    db.commit()
    db.refresh(folder)
    return folder


@router.delete("/folders/{folder_id}", status_code=204)
def delete_folder(folder_id: str, db: Session = Depends(get_db)):
    folder = db.query(Folder).filter(Folder.id == folder_id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    db.delete(folder)
    db.commit()
    return None


# ---- Saved Requests ----


@router.post(
    "/{collection_id}/requests", response_model=SavedRequestOut, status_code=201
)
def create_saved_request(
    collection_id: str, payload: SavedRequestCreate, db: Session = Depends(get_db)
):
    _get_collection_or_404(db, collection_id)
    req = SavedRequest(
        collection_id=collection_id,
        folder_id=payload.folder_id,
        name=payload.name,
        method=payload.method,
        url=payload.url,
        params=[p.model_dump() for p in payload.params],
        headers=[h.model_dump() for h in payload.headers],
        body=payload.body.model_dump(),
        auth=payload.auth.model_dump(),
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


@router.get("/requests/{request_id}", response_model=SavedRequestOut)
def get_saved_request(request_id: str, db: Session = Depends(get_db)):
    req = db.query(SavedRequest).filter(SavedRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    return req


@router.patch("/requests/{request_id}", response_model=SavedRequestOut)
def update_saved_request(
    request_id: str, payload: SavedRequestUpdate, db: Session = Depends(get_db)
):
    req = db.query(SavedRequest).filter(SavedRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    data = payload.model_dump(exclude_unset=True)
    for field in ["name", "method", "url", "folder_id", "sort_order"]:
        if field in data:
            setattr(req, field, data[field])
    if "params" in data and data["params"] is not None:
        req.params = data["params"]
    if "headers" in data and data["headers"] is not None:
        req.headers = data["headers"]
    if "body" in data and data["body"] is not None:
        req.body = data["body"]
    if "auth" in data and data["auth"] is not None:
        req.auth = data["auth"]

    db.commit()
    db.refresh(req)
    return req


@router.delete("/requests/{request_id}", status_code=204)
def delete_saved_request(request_id: str, db: Session = Depends(get_db)):
    req = db.query(SavedRequest).filter(SavedRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    db.delete(req)
    db.commit()
    return None
