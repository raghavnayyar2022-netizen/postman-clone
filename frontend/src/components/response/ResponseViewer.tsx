"use client";

import { useMemo, useState } from "react";
import { RunResponse } from "@/lib/types";
import { highlightJson, tryFormatJson } from "@/lib/jsonHighlight";
import { Copy } from "lucide-react";
import toast from "react-hot-toast";

function statusColor(status: number | null) {
  if (status === null) return "var(--pm-error)";
  if (status >= 200 && status < 300) return "var(--pm-success)";
  if (status >= 300 && status < 400) return "var(--pm-info)";
  return "var(--pm-error)";
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

type ViewTab = "pretty" | "raw" | "headers";

export default function ResponseViewer({
  response,
  isSending,
}: {
  response: RunResponse | null;
  isSending: boolean;
}) {
  const [viewTab, setViewTab] = useState<ViewTab>("pretty");

  const { formatted, isJson } = useMemo(
    () => (response ? tryFormatJson(response.body) : { formatted: "", isJson: false }),
    [response]
  );

  const headerEntries = response ? Object.entries(response.headers) : [];

  function copyBody() {
    if (!response) return;
    navigator.clipboard.writeText(response.body);
    toast.success("Copied response body");
  }

  if (isSending) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[13px]" style={{ color: "var(--pm-text-muted)" }}>
          Sending request…
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <p className="text-[13px] font-medium mb-1" style={{ color: "var(--pm-text-secondary)" }}>
          Enter the URL and click Send to get a response
        </p>
        <p className="text-[12px]" style={{ color: "var(--pm-text-muted)" }}>
          Responses render here, including status, time, size, and headers.
        </p>
      </div>
    );
  }

  if (response.error) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <p className="text-[13px] font-semibold mb-1" style={{ color: "var(--pm-error)" }}>
          Request failed
        </p>
        <p className="text-[12.5px] max-w-md" style={{ color: "var(--pm-text-secondary)" }}>
          {response.error}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* status bar */}
      <div
        className="flex items-center gap-4 px-3 py-2 text-[12.5px] shrink-0"
        style={{ borderBottom: "1px solid var(--pm-border)" }}
      >
        <span>
          Status:{" "}
          <strong style={{ color: statusColor(response.status_code) }}>
            {response.status_code}
            {response.status_text ? ` ${response.status_text}` : ""}
          </strong>
        </span>
        <span style={{ color: "var(--pm-text-secondary)" }}>
          Time: <strong style={{ color: "var(--pm-text)" }}>{response.time_ms} ms</strong>
        </span>
        <span style={{ color: "var(--pm-text-secondary)" }}>
          Size: <strong style={{ color: "var(--pm-text)" }}>{formatSize(response.size_bytes)}</strong>
        </span>
      </div>

      {/* view tabs */}
      <div
        className="flex items-center justify-between px-3"
        style={{ borderBottom: "1px solid var(--pm-border)" }}
      >
        <div className="flex items-center gap-4">
          {(["pretty", "raw", "headers"] as ViewTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setViewTab(t)}
              className="py-2 text-[12px] font-medium capitalize"
              style={{
                color: viewTab === t ? "var(--pm-orange)" : "var(--pm-text-secondary)",
                borderBottom: viewTab === t ? "2px solid var(--pm-orange)" : "2px solid transparent",
              }}
            >
              {t}
              {t === "headers" && headerEntries.length > 0 ? ` (${headerEntries.length})` : ""}
            </button>
          ))}
        </div>
        {viewTab !== "headers" && (
          <button onClick={copyBody} className="p-1.5 hover:opacity-70" style={{ color: "var(--pm-text-secondary)" }}>
            <Copy size={13} />
          </button>
        )}
      </div>

      <div className="grow overflow-auto min-h-0">
        {viewTab === "pretty" && (
          <pre
            className="px-3 py-3 text-[12.5px] font-mono-pm whitespace-pre-wrap break-all"
            style={{ color: "var(--pm-text)" }}
            dangerouslySetInnerHTML={{
              __html: isJson ? highlightJson(formatted) : escapeHtml(response.body),
            }}
          />
        )}
        {viewTab === "raw" && (
          <pre
            className="px-3 py-3 text-[12.5px] font-mono-pm whitespace-pre-wrap break-all"
            style={{ color: "var(--pm-text)" }}
          >
            {response.body}
          </pre>
        )}
        {viewTab === "headers" && (
          <div className="px-3 py-2">
            {headerEntries.length === 0 && (
              <p className="text-[12px] py-3" style={{ color: "var(--pm-text-muted)" }}>
                No headers
              </p>
            )}
            <div className="grid" style={{ gridTemplateColumns: "200px 1fr" }}>
              {headerEntries.map(([key, value]) => (
                <div key={key} className="contents">
                  <div
                    className="px-2 py-1.5 text-[12px] font-mono-pm font-medium truncate"
                    style={{ borderBottom: "1px solid var(--pm-border)", color: "var(--pm-text)" }}
                  >
                    {key}
                  </div>
                  <div
                    className="px-2 py-1.5 text-[12px] font-mono-pm break-all"
                    style={{ borderBottom: "1px solid var(--pm-border)", color: "var(--pm-text-secondary)" }}
                  >
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
