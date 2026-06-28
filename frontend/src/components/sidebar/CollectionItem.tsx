"use client";

import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  Folder as FolderIcon,
  MoreHorizontal,
  Plus,
  Trash2,
  Pencil,
} from "lucide-react";
import { Collection, Folder, SavedRequest } from "@/lib/types";
import MethodBadge from "@/components/ui/MethodBadge";
import { useApp } from "@/store/appStore";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function CollectionItem({
  collection,
  onAddRequest,
  onRename,
  onDelete,
}: {
  collection: Collection;
  onAddRequest: (collectionId: string, folderId: string | null) => void;
  onRename: (collectionId: string) => void;
  onDelete: (collectionId: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const { openSavedRequestTab, refreshCollection } = useApp();

  const rootRequests = collection.requests.filter((r) => !r.folder_id);
  const rootFolders = collection.folders.filter((f) => !f.parent_folder_id);

  async function handleDeleteRequest(req: SavedRequest) {
    if (!confirm(`Delete request "${req.name}"?`)) return;
    await api.deleteSavedRequest(req.id);
    await refreshCollection(collection.id);
    toast.success("Request deleted");
  }

  return (
    <div>
      <div
        className="group flex items-center gap-1 px-2 py-1.5 rounded cursor-pointer hover:opacity-90"
        style={{ color: "var(--pm-text)" }}
        onClick={() => setExpanded((e) => !e)}
        onMouseLeave={() => setMenuOpen(false)}
      >
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <span className="text-[13px] font-medium grow truncate">{collection.name}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddRequest(collection.id, null);
          }}
          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:opacity-70"
          style={{ color: "var(--pm-text-secondary)" }}
          title="Add request"
        >
          <Plus size={13} />
        </button>
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((m) => !m);
            }}
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:opacity-70"
            style={{ color: "var(--pm-text-secondary)" }}
          >
            <MoreHorizontal size={13} />
          </button>
          {menuOpen && (
            <div
              className="absolute right-0 top-5 z-20 rounded shadow-lg py-1 text-[12px]"
              style={{ background: "var(--pm-bg)", border: "1px solid var(--pm-border)", minWidth: 130 }}
            >
              <button
                className="flex items-center gap-2 w-full px-3 py-1.5 hover:opacity-80 text-left"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  onRename(collection.id);
                }}
              >
                <Pencil size={12} /> Rename
              </button>
              <button
                className="flex items-center gap-2 w-full px-3 py-1.5 hover:opacity-80 text-left"
                style={{ color: "var(--pm-error)" }}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  onDelete(collection.id);
                }}
              >
                <Trash2 size={12} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {expanded && (
        <div className="ml-3 pl-2" style={{ borderLeft: "1px solid var(--pm-border)" }}>
          {rootFolders.map((folder) => (
            <FolderRow
              key={folder.id}
              folder={folder}
              collection={collection}
              onAddRequest={onAddRequest}
              onDeleteRequest={handleDeleteRequest}
            />
          ))}
          {rootRequests.map((req) => (
            <RequestRow
              key={req.id}
              req={req}
              onClick={() => openSavedRequestTab(req)}
              onDelete={() => handleDeleteRequest(req)}
            />
          ))}
          {rootFolders.length === 0 && rootRequests.length === 0 && (
            <div className="px-2 py-1.5 text-[12px]" style={{ color: "var(--pm-text-muted)" }}>
              No requests yet
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FolderRow({
  folder,
  collection,
  onAddRequest,
  onDeleteRequest,
}: {
  folder: Folder;
  collection: Collection;
  onAddRequest: (collectionId: string, folderId: string | null) => void;
  onDeleteRequest: (req: SavedRequest) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const { openSavedRequestTab } = useApp();
  const requests = collection.requests.filter((r) => r.folder_id === folder.id);

  return (
    <div>
      <div
        className="group flex items-center gap-1 px-2 py-1.5 rounded cursor-pointer hover:opacity-90"
        style={{ color: "var(--pm-text)" }}
        onClick={() => setExpanded((e) => !e)}
      >
        {expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        <FolderIcon size={13} style={{ color: "var(--pm-text-secondary)" }} />
        <span className="text-[12.5px] grow truncate">{folder.name}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddRequest(collection.id, folder.id);
          }}
          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:opacity-70"
          style={{ color: "var(--pm-text-secondary)" }}
          title="Add request"
        >
          <Plus size={12} />
        </button>
      </div>
      {expanded && (
        <div className="ml-3 pl-2" style={{ borderLeft: "1px solid var(--pm-border)" }}>
          {requests.map((req) => (
            <RequestRow
              key={req.id}
              req={req}
              onClick={() => openSavedRequestTab(req)}
              onDelete={() => onDeleteRequest(req)}
            />
          ))}
          {requests.length === 0 && (
            <div className="px-2 py-1 text-[11.5px]" style={{ color: "var(--pm-text-muted)" }}>
              Empty folder
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RequestRow({
  req,
  onClick,
  onDelete,
}: {
  req: SavedRequest;
  onClick: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className="group flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer hover:opacity-90"
      style={{ color: "var(--pm-text)" }}
      onClick={onClick}
    >
      <MethodBadge method={req.method} size="sm" />
      <span className="text-[12.5px] grow truncate">{req.name}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:opacity-70"
        style={{ color: "var(--pm-text-secondary)" }}
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
}
