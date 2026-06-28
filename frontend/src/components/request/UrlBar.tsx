"use client";

import { useState } from "react";
import { ChevronDown, Save, Code2 } from "lucide-react";
import { HTTP_METHODS, HttpMethod, RequestTab } from "@/lib/types";
import { useApp } from "@/store/appStore";
import { api } from "@/lib/api";
import { getVariableMap } from "@/lib/variables";
import { parseParamsFromUrl } from "@/components/request/ParamsEditor";
import CodeSnippetModal from "@/components/modals/CodeSnippetModal";
import toast from "react-hot-toast";

export default function UrlBar({
  tab,
  onSend,
  onSaveClick,
}: {
  tab: RequestTab;
  onSend: () => void;
  onSaveClick: () => void;
}) {
  const { updateTab, environments, activeEnvironmentId, refreshCollection } = useApp();
  const [methodOpen, setMethodOpen] = useState(false);
  const [codeModalOpen, setCodeModalOpen] = useState(false);

  const activeEnv = environments.find((e) => e.id === activeEnvironmentId);
  const variables = getVariableMap(activeEnv);
  const hasUnresolved =
    tab.url.includes("{{") &&
    [...tab.url.matchAll(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g)].some((m) => !(m[1] in variables));

  function setMethod(method: HttpMethod) {
    updateTab(tab.tabId, { method, isDirty: true });
    setMethodOpen(false);
  }

  async function handleSaveExisting() {
    if (!tab.savedRequestId) {
      onSaveClick();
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

  return (
    <div className="flex items-center gap-2 px-3 py-2.5">
      <div className="relative shrink-0">
        <button
          onClick={() => setMethodOpen((o) => !o)}
          data-method={tab.method}
          className="flex items-center gap-1 px-2.5 py-2 rounded font-mono-pm font-bold text-[13px]"
          style={{ border: "1px solid var(--pm-border-strong)", minWidth: 100, background: "var(--pm-bg)" }}
        >
          <span className="grow text-left">{tab.method}</span>
          <ChevronDown size={13} />
        </button>
        {methodOpen && (
          <div
            className="absolute left-0 top-10 z-30 rounded shadow-lg py-1"
            style={{ background: "var(--pm-bg)", border: "1px solid var(--pm-border)", minWidth: 110 }}
            onMouseLeave={() => setMethodOpen(false)}
          >
            {HTTP_METHODS.map((m) => (
              <button
                key={m}
                data-method={m}
                onClick={() => setMethod(m)}
                className="w-full text-left px-3 py-1.5 font-mono-pm font-bold text-[12.5px] hover:opacity-80"
              >
                {m}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grow relative">
        <input
          value={tab.url}
          onChange={(e) => {
            const newUrl = e.target.value;
            const newParams = parseParamsFromUrl(newUrl, tab.params);
            updateTab(tab.tabId, { url: newUrl, params: newParams, isDirty: true });
          }}
          placeholder="Enter URL or paste text (use {{variable}} for environment values)"
          className="w-full px-3 py-2 rounded text-[13px] font-mono-pm outline-none"
          style={{
            border: `1px solid ${hasUnresolved ? "var(--pm-warning)" : "var(--pm-border-strong)"}`,
            background: "var(--pm-bg)",
            color: "var(--pm-text)",
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSend();
          }}
        />
        {hasUnresolved && (
          <div
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10.5px] px-1.5 py-0.5 rounded"
            style={{ background: "var(--pm-orange-light)", color: "var(--pm-orange-dark)" }}
            title="Some {{variables}} aren't defined in the active environment"
          >
            unresolved var
          </div>
        )}
      </div>

      <button
        onClick={onSend}
        disabled={tab.isSending}
        className="px-5 py-2 rounded font-medium text-[13px] text-white shrink-0 disabled:opacity-70"
        style={{ background: "var(--pm-orange)" }}
      >
        {tab.isSending ? "Sending…" : "Send"}
      </button>

      <button
        onClick={() => setCodeModalOpen(true)}
        className="p-2 rounded shrink-0 hover:opacity-70"
        style={{ border: "1px solid var(--pm-border-strong)", color: "var(--pm-text-secondary)" }}
        title="Generate code snippet"
      >
        <Code2 size={15} />
      </button>

      <button
        onClick={tab.savedRequestId ? handleSaveExisting : onSaveClick}
        className="p-2 rounded shrink-0 hover:opacity-70"
        style={{ border: "1px solid var(--pm-border-strong)", color: "var(--pm-text-secondary)" }}
        title="Save"
      >
        <Save size={15} />
      </button>

      <CodeSnippetModal isOpen={codeModalOpen} onClose={() => setCodeModalOpen(false)} tab={tab} />
    </div>
  );
}