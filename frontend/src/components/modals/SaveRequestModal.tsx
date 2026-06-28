"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { api } from "@/lib/api";
import { useApp } from "@/store/appStore";
import { RequestTab } from "@/lib/types";
import toast from "react-hot-toast";

export default function SaveRequestModal({
  isOpen,
  onClose,
  tab,
  defaultCollectionId,
  defaultFolderId,
  onSaved,
}: {
  isOpen: boolean;
  onClose: () => void;
  tab: RequestTab | null;
  defaultCollectionId?: string | null;
  defaultFolderId?: string | null;
  onSaved: (savedRequestId: string, collectionId: string) => void;
}) {
  if (!isOpen || !tab) return null;
  // remount with fresh local state each time the modal opens for a (possibly
  // different) tab, instead of syncing props into state via an effect
  return (
    <SaveRequestModalInner
      key={tab.tabId}
      onClose={onClose}
      tab={tab}
      defaultCollectionId={defaultCollectionId}
      defaultFolderId={defaultFolderId}
      onSaved={onSaved}
    />
  );
}

function SaveRequestModalInner({
  onClose,
  tab,
  defaultCollectionId,
  defaultFolderId,
  onSaved,
}: {
  onClose: () => void;
  tab: RequestTab;
  defaultCollectionId?: string | null;
  defaultFolderId?: string | null;
  onSaved: (savedRequestId: string, collectionId: string) => void;
}) {
  const { collections, collectionDetails, refreshCollection } = useApp();
  const [name, setName] = useState(tab.name || "Untitled Request");
  const [collectionId, setCollectionId] = useState<string>(
    defaultCollectionId || collections[0]?.id || ""
  );
  const [folderId, setFolderId] = useState<string>(defaultFolderId || "");
  const [saving, setSaving] = useState(false);

  const folders = collectionId ? collectionDetails[collectionId]?.folders || [] : [];

  async function handleSave() {
    if (!collectionId) {
      toast.error("Choose a collection");
      return;
    }
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    setSaving(true);
    try {
      const saved = await api.createSavedRequest(collectionId, {
        name: name.trim(),
        folder_id: folderId || null,
        method: tab.method,
        url: tab.url,
        params: tab.params,
        headers: tab.headers,
        body: tab.body,
        auth: tab.auth,
      });
      await refreshCollection(collectionId);
      toast.success("Request saved");
      onSaved(saved.id, collectionId);
      onClose();
    } catch {
      toast.error("Failed to save request");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Save Request"
      isOpen={true}
      onClose={onClose}
      footer={
        <>
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-[13px] rounded"
            style={{ color: "var(--pm-text-secondary)" }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-3 py-1.5 text-[13px] rounded font-medium text-white disabled:opacity-60"
            style={{ background: "var(--pm-orange)" }}
          >
            Save
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div>
          <label className="block text-[12px] font-medium mb-1" style={{ color: "var(--pm-text-secondary)" }}>
            Request name
          </label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded text-[13px] outline-none"
            style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium mb-1" style={{ color: "var(--pm-text-secondary)" }}>
            Collection
          </label>
          <select
            value={collectionId}
            onChange={(e) => {
              setCollectionId(e.target.value);
              setFolderId("");
            }}
            className="w-full px-2.5 py-1.5 rounded text-[13px] outline-none"
            style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
          >
            <option value="" disabled>
              Select a collection
            </option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        {folders.length > 0 && (
          <div>
            <label className="block text-[12px] font-medium mb-1" style={{ color: "var(--pm-text-secondary)" }}>
              Folder (optional)
            </label>
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded text-[13px] outline-none"
              style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
            >
              <option value="">No folder</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </Modal>
  );
}
