"use client";

import { useEffect } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useApp } from "@/store/appStore";
import Sidebar from "@/components/sidebar/Sidebar";
import TopBar from "@/components/layout/TopBar";
import IconRail from "@/components/layout/IconRail";
import RequestTabsBar from "@/components/request/RequestTabsBar";
import RequestPane from "@/components/request/RequestPane";
import KeyboardShortcutsModal from "@/components/modals/KeyboardShortcutsModal";
import { Plus } from "lucide-react";

export default function Home() {
  const { tabs, activeTabId, activeTab, openNewTab, closeTab } = useApp();

  // global shortcuts that aren't scoped to a specific open request:
  // Cmd/Ctrl+T -> new tab, Cmd/Ctrl+W -> close active tab
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMeta = e.metaKey || e.ctrlKey;
      if (!isMeta) return;

      if (e.key.toLowerCase() === "t") {
        e.preventDefault();
        openNewTab();
      } else if (e.key.toLowerCase() === "w") {
        if (activeTabId) {
          e.preventDefault();
          closeTab(activeTabId);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTabId, openNewTab, closeTab]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ background: "var(--pm-bg)" }}>
      <TopBar />
      <div className="grow min-h-0 flex">
        <IconRail />
        <div className="grow min-h-0">
          <PanelGroup direction="horizontal">
            <Panel defaultSize={22} minSize={15} maxSize={40}>
              <Sidebar />
            </Panel>
            <PanelResizeHandle className="resize-handle resize-handle-horizontal" />
            <Panel defaultSize={78} minSize={40}>
              <div className="flex flex-col h-full min-h-0">
                {tabs.length > 0 && <RequestTabsBar />}
                {activeTab ? (
                  <RequestPane key={activeTab.tabId} tab={activeTab} />
                ) : (
                  <EmptyState onNewRequest={openNewTab} />
                )}
              </div>
            </Panel>
          </PanelGroup>
        </div>
      </div>
      <KeyboardShortcutsModal />
    </div>
  );
}

function EmptyState({ onNewRequest }: { onNewRequest: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 text-center">
      <div
        className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-[20px] mb-3"
        style={{ background: "var(--pm-orange)" }}
      >
        P
      </div>
      <p className="text-[14px] font-medium mb-1" style={{ color: "var(--pm-text)" }}>
        No request open
      </p>
      <p className="text-[12.5px] mb-4 max-w-sm" style={{ color: "var(--pm-text-muted)" }}>
        Open a saved request from the sidebar, or start a new one.
      </p>
      <button
        onClick={onNewRequest}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded text-[13px] font-medium text-white"
        style={{ background: "var(--pm-orange)" }}
      >
        <Plus size={14} /> New Request
      </button>
    </div>
  );
}