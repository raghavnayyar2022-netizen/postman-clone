"use client";

import { useState } from "react";
import { Plus, Search, FolderPlus } from "lucide-react";
import { useApp } from "@/store/appStore";
import CollectionItem from "@/components/sidebar/CollectionItem";
import HistoryRow from "@/components/sidebar/HistoryRow";
import CollectionModal from "@/components/modals/CollectionModal";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function Sidebar() {
  const {
    collections,
    collectionDetails,
    loadingCollections,
    history,
    loadingHistory,
    sidebarTab,
    setSidebarTab,
    openNewTab,
    openSavedRequestTab,
    refreshCollections,
    refreshCollection,
    refreshHistory,
  } = useApp();

  const [search, setSearch] = useState("");
  const [collectionModal, setCollectionModal] = useState<
    { mode: "create" } | { mode: "rename"; id: string; name: string; description: string } | null
  >(null);

  const filteredCollections = collections
    .map((c) => collectionDetails[c.id])
    .filter(Boolean)
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  const filteredHistory = history.filter((h) =>
    h.url.toLowerCase().includes(search.toLowerCase())
  );

  async function handleAddRequest(collectionId: string, folderId: string | null) {
    // create a blank saved request directly inside the collection/folder,
    // then it appears in the tree; user can rename/edit and it's already persisted
    try {
      const created = await api.createSavedRequest(collectionId, {
        name: "Untitled Request",
        folder_id: folderId,
        method: "GET",
        url: "",
        params: [],
        headers: [],
        body: { mode: "none" },
        auth: { type: "none" },
      });
      await refreshCollection(collectionId);
      await refreshCollections();
      openSavedRequestTab(created);
    } catch {
      toast.error("Failed to add request");
    }
  }

  async function handleDeleteCollection(collectionId: string) {
    const col = collectionDetails[collectionId];
    if (!confirm(`Delete collection "${col?.name}" and all its requests?`)) return;
    await api.deleteCollection(collectionId);
    await refreshCollections();
    toast.success("Collection deleted");
  }

  function handleRenameCollection(collectionId: string) {
    const col = collectionDetails[collectionId];
    if (!col) return;
    setCollectionModal({
      mode: "rename",
      id: collectionId,
      name: col.name,
      description: col.description,
    });
  }

  async function handleClearHistory() {
    if (!confirm("Clear all history? This can't be undone.")) return;
    await api.clearHistory();
    await refreshHistory();
    toast.success("History cleared");
  }

  return (
    <div
      className="flex flex-col h-full"
      style={{ background: "var(--pm-bg-sidebar)", borderRight: "1px solid var(--pm-border)" }}
    >
      {/* Tabs */}
      <div className="flex items-center px-2 pt-2 gap-1">
        {(["collections", "history"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSidebarTab(tab)}
            className="px-3 py-1.5 text-[12.5px] font-medium rounded-t capitalize"
            style={{
              color: sidebarTab === tab ? "var(--pm-orange)" : "var(--pm-text-secondary)",
              borderBottom: sidebarTab === tab ? "2px solid var(--pm-orange)" : "2px solid transparent",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search + actions */}
      <div className="px-2 pt-2 pb-1.5 flex items-center gap-1.5" style={{ borderBottom: "1px solid var(--pm-border)" }}>
        <div
          className="flex items-center gap-1.5 px-2 py-1 rounded grow"
          style={{ background: "var(--pm-bg-tertiary)" }}
        >
          <Search size={12} style={{ color: "var(--pm-text-muted)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={sidebarTab === "collections" ? "Search collections" : "Search history"}
            className="text-[12px] bg-transparent outline-none grow"
            style={{ color: "var(--pm-text)" }}
          />
        </div>
        {sidebarTab === "collections" ? (
          <button
            onClick={() => setCollectionModal({ mode: "create" })}
            className="p-1.5 rounded hover:opacity-70 shrink-0"
            style={{ color: "var(--pm-text-secondary)" }}
            title="New collection"
          >
            <FolderPlus size={15} />
          </button>
        ) : (
          history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-[11px] px-1.5 shrink-0 hover:opacity-70"
              style={{ color: "var(--pm-text-secondary)" }}
            >
              Clear
            </button>
          )
        )}
        <button
          onClick={openNewTab}
          className="p-1.5 rounded hover:opacity-70 shrink-0"
          style={{ color: "var(--pm-text-secondary)" }}
          title="New request tab"
        >
          <Plus size={15} />
        </button>
      </div>

      {/* Content */}
      <div className="grow overflow-y-auto px-1.5 py-2">
        {sidebarTab === "collections" ? (
          <>
            {loadingCollections && (
              <div className="px-2 py-4 text-[12px]" style={{ color: "var(--pm-text-muted)" }}>
                Loading collections…
              </div>
            )}
            {!loadingCollections && filteredCollections.length === 0 && (
              <div className="px-2 py-6 text-center">
                <p className="text-[12.5px] mb-2" style={{ color: "var(--pm-text-muted)" }}>
                  No collections yet
                </p>
                <button
                  onClick={() => setCollectionModal({ mode: "create" })}
                  className="text-[12px] font-medium"
                  style={{ color: "var(--pm-orange)" }}
                >
                  + Create a collection
                </button>
              </div>
            )}
            {filteredCollections.map((c) => (
              <CollectionItem
                key={c.id}
                collection={c}
                onAddRequest={handleAddRequest}
                onRename={handleRenameCollection}
                onDelete={handleDeleteCollection}
              />
            ))}
          </>
        ) : (
          <>
            {loadingHistory && (
              <div className="px-2 py-4 text-[12px]" style={{ color: "var(--pm-text-muted)" }}>
                Loading history…
              </div>
            )}
            {!loadingHistory && filteredHistory.length === 0 && (
              <div className="px-2 py-6 text-center text-[12.5px]" style={{ color: "var(--pm-text-muted)" }}>
                No requests sent yet
              </div>
            )}
            {filteredHistory.map((h) => (
              <HistoryRow key={h.id} entry={h} />
            ))}
          </>
        )}
      </div>

      <CollectionModal
        isOpen={collectionModal !== null}
        onClose={() => setCollectionModal(null)}
        mode={collectionModal?.mode || "create"}
        collectionId={collectionModal?.mode === "rename" ? collectionModal.id : undefined}
        initialName={collectionModal?.mode === "rename" ? collectionModal.name : ""}
        initialDescription={collectionModal?.mode === "rename" ? collectionModal.description : ""}
      />
    </div>
  );
}
