"use client";

import { Trash2 } from "lucide-react";
import { HistoryEntry } from "@/lib/types";
import MethodBadge from "@/components/ui/MethodBadge";
import { useApp } from "@/store/appStore";
import { api } from "@/lib/api";

function statusColor(status: number | null) {
  if (status === null) return "var(--pm-error)";
  if (status >= 200 && status < 300) return "var(--pm-success)";
  if (status >= 300 && status < 400) return "var(--pm-info)";
  if (status >= 400) return "var(--pm-error)";
  return "var(--pm-text-secondary)";
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso + "Z").getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function HistoryRow({ entry }: { entry: HistoryEntry }) {
  const { openHistoryTab, refreshHistory } = useApp();

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    await api.deleteHistoryEntry(entry.id);
    await refreshHistory();
  }

  return (
    <div
      className="group flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer hover:opacity-90"
      style={{ color: "var(--pm-text)" }}
      onClick={() => openHistoryTab(entry)}
      title={entry.url}
    >
      <MethodBadge method={entry.method} size="sm" />
      <div className="grow min-w-0">
        <div className="text-[12.5px] truncate">{entry.url}</div>
        <div className="text-[10.5px] flex items-center gap-1.5" style={{ color: "var(--pm-text-muted)" }}>
          <span style={{ color: statusColor(entry.status_code) }}>
            {entry.error ? "Error" : entry.status_code ?? "—"}
          </span>
          <span>·</span>
          <span>{timeAgo(entry.sent_at)}</span>
        </div>
      </div>
      <button
        onClick={handleDelete}
        className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:opacity-70 shrink-0"
        style={{ color: "var(--pm-text-secondary)" }}
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
}
