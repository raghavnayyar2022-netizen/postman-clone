"use client";

import { X, Plus } from "lucide-react";
import { useApp } from "@/store/appStore";
import MethodBadge from "@/components/ui/MethodBadge";

export default function RequestTabsBar() {
  const { tabs, activeTabId, setActiveTabId, closeTab, openNewTab } = useApp();

  return (
    <div
      className="flex items-stretch overflow-x-auto shrink-0"
      style={{ borderBottom: "1px solid var(--pm-border)", background: "var(--pm-bg-secondary)" }}
    >
      {tabs.map((tab) => {
        const isActive = tab.tabId === activeTabId;
        return (
          <div
            key={tab.tabId}
            onClick={() => setActiveTabId(tab.tabId)}
            className="group flex items-center gap-1.5 px-3 py-2 cursor-pointer shrink-0 min-w-0"
            style={{
              background: isActive ? "var(--pm-bg)" : "transparent",
              borderRight: "1px solid var(--pm-border)",
              borderTop: isActive ? "2px solid var(--pm-orange)" : "2px solid transparent",
              maxWidth: 220,
            }}
          >
            <MethodBadge method={tab.method} size="sm" />
            <span
              className="text-[12.5px] truncate"
              style={{ color: isActive ? "var(--pm-text)" : "var(--pm-text-secondary)" }}
            >
              {tab.isDirty ? "● " : ""}
              {tab.name || "Untitled Request"}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.tabId);
              }}
              className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:opacity-70 shrink-0"
              style={{ color: "var(--pm-text-secondary)" }}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
      <button
        onClick={openNewTab}
        className="px-3 flex items-center hover:opacity-70 shrink-0"
        style={{ color: "var(--pm-text-secondary)" }}
        title="New tab"
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
