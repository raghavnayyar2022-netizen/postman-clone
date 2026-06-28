"use client";

import { useEffect, useState } from "react";
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from "react-resizable-panels";
import { RequestTab } from "@/lib/types";
import { useApp } from "@/store/appStore";
import { api } from "@/lib/api";
import UrlBar from "@/components/request/UrlBar";
import RequestEditorTabs from "@/components/request/RequestEditorTabs";
import ResponseViewer from "@/components/response/ResponseViewer";
import SaveRequestModal from "@/components/modals/SaveRequestModal";
import toast from "react-hot-toast";

export default function RequestPane({ tab }: { tab: RequestTab }) {
  const { updateTab, activeEnvironmentId, refreshHistory, refreshCollection } = useApp();
  const [saveModalOpen, setSaveModalOpen] = useState(false);

  async function handleSend() {
    if (!tab.url.trim()) {
      toast.error("Enter a URL first");
      return;
    }
    updateTab(tab.tabId, { isSending: true });
    try {
      const result = await api.run({
        method: tab.method,
        url: tab.url,
        params: tab.params,
        headers: tab.headers,
        body: tab.body,
        auth: tab.auth,
        environment_id: activeEnvironmentId,
        save_to_history: true,
      });
      updateTab(tab.tabId, { response: result, isSending: false });
      await refreshHistory();
      if (result.error) {
        toast.error(result.error);
      }
    } catch {
      updateTab(tab.tabId, { isSending: false });
      toast.error("Failed to send request — is the backend running?");
    }
  }

  async function handleSaveShortcut() {
    if (!tab.savedRequestId) {
      setSaveModalOpen(true);
      return;
    }
    try {
      await api.updateSavedRequest(tab.savedRequestId, {
        name: tab.name,
        method: tab.method,
        url: tab.url,
        params: tab.params,
        headers: tab.headers,
        body: tab.body,
        auth: tab.auth,
      });
      if (tab.collectionId) await refreshCollection(tab.collectionId);
      updateTab(tab.tabId, { isDirty: false });
      toast.success("Request saved");
    } catch {
      toast.error("Failed to save");
    }
  }

  // keyboard shortcuts scoped to the currently active request tab:
  // Cmd/Ctrl+Enter -> send, Cmd/Ctrl+S -> save
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMeta = e.metaKey || e.ctrlKey;
      if (!isMeta) return;

      if (e.key === "Enter") {
        e.preventDefault();
        handleSend();
      } else if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSaveShortcut();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  function handleSaved(savedRequestId: string, collectionId: string) {
    updateTab(tab.tabId, { savedRequestId, collectionId, isDirty: false });
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <UrlBar tab={tab} onSend={handleSend} onSaveClick={() => setSaveModalOpen(true)} />

      <PanelGroup direction="vertical" className="grow min-h-0">
        <Panel defaultSize={50} minSize={20}>
          <RequestEditorTabs tab={tab} />
        </Panel>
        <PanelResizeHandle className="resize-handle resize-handle-vertical" />
        <Panel defaultSize={50} minSize={20}>
          <ResponseViewer response={tab.response} isSending={tab.isSending} />
        </Panel>
      </PanelGroup>

      <SaveRequestModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        tab={tab}
        defaultCollectionId={tab.collectionId}
        onSaved={handleSaved}
      />
    </div>
  );
}