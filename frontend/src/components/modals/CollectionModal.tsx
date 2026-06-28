"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { api } from "@/lib/api";
import { useApp } from "@/store/appStore";
import toast from "react-hot-toast";

export default function CollectionModal({
  isOpen,
  onClose,
  mode,
  collectionId,
  initialName = "",
  initialDescription = "",
}: {
  isOpen: boolean;
  onClose: () => void;
  mode: "create" | "rename";
  collectionId?: string;
  initialName?: string;
  initialDescription?: string;
}) {
  if (!isOpen) return null;
  // key forces a fresh mount (and therefore fresh local state) whenever the
  // modal is reopened for a different collection or in a different mode
  return (
    <CollectionModalInner
      key={`${mode}-${collectionId || "new"}`}
      isOpen={isOpen}
      onClose={onClose}
      mode={mode}
      collectionId={collectionId}
      initialName={initialName}
      initialDescription={initialDescription}
    />
  );
}

function CollectionModalInner({
  isOpen,
  onClose,
  mode,
  collectionId,
  initialName,
  initialDescription,
}: {
  isOpen: boolean;
  onClose: () => void;
  mode: "create" | "rename";
  collectionId?: string;
  initialName: string;
  initialDescription: string;
}) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [saving, setSaving] = useState(false);
  const { refreshCollections, refreshCollection } = useApp();


  async function handleSave() {
    if (!name.trim()) {
      toast.error("Collection name is required");
      return;
    }
    setSaving(true);
    try {
      if (mode === "create") {
        await api.createCollection(name.trim(), description.trim());
        toast.success("Collection created");
      } else if (collectionId) {
        await api.updateCollection(collectionId, {
          name: name.trim(),
          description: description.trim(),
        });
        await refreshCollection(collectionId);
        toast.success("Collection renamed");
      }
      await refreshCollections();
      onClose();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={mode === "create" ? "Create New Collection" : "Rename Collection"}
      isOpen={isOpen}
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
            {mode === "create" ? "Create" : "Save"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div>
          <label className="block text-[12px] font-medium mb-1" style={{ color: "var(--pm-text-secondary)" }}>
            Name
          </label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. My API Collection"
            className="w-full px-2.5 py-1.5 rounded text-[13px] outline-none"
            style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
            }}
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium mb-1" style={{ color: "var(--pm-text-secondary)" }}>
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's this collection for?"
            rows={3}
            className="w-full px-2.5 py-1.5 rounded text-[13px] outline-none resize-none"
            style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
          />
        </div>
      </div>
    </Modal>
  );
}
