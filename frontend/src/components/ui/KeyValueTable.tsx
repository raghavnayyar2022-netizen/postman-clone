"use client";

import { Trash2 } from "lucide-react";
import { KeyValueItem, newKeyValueRow } from "@/lib/types";

export default function KeyValueTable({
  items,
  onChange,
  keyPlaceholder = "Key",
  valuePlaceholder = "Value",
}: {
  items: KeyValueItem[];
  onChange: (items: KeyValueItem[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}) {
  // always keep one trailing empty row to type into
  const rows: KeyValueItem[] =
    items.length === 0 || items[items.length - 1].key !== "" || items[items.length - 1].value !== ""
      ? [...items, newKeyValueRow()]
      : items;

  function updateRow(index: number, patch: Partial<KeyValueItem>) {
    const next = rows.map((r, i) => (i === index ? { ...r, ...patch } : r));
    // drop trailing empty rows beyond the single placeholder
    const trimmed = next.filter((r, i) => i === next.length - 1 || r.key !== "" || r.value !== "");
    onChange(trimmed);
  }

  function deleteRow(index: number) {
    const next = rows.filter((_, i) => i !== index);
    onChange(next);
  }

  return (
    <div className="w-full">
      <div
        className="grid text-[12px]"
        style={{ gridTemplateColumns: "32px 1fr 1fr 32px" }}
      >
        <div
          className="px-2 py-1.5 font-medium uppercase text-[10px]"
          style={{ color: "var(--pm-text-muted)" }}
        ></div>
        <div
          className="px-2 py-1.5 font-medium uppercase text-[10px]"
          style={{ color: "var(--pm-text-muted)" }}
        >
          Key
        </div>
        <div
          className="px-2 py-1.5 font-medium uppercase text-[10px]"
          style={{ color: "var(--pm-text-muted)" }}
        >
          Value
        </div>
        <div></div>

        {rows.map((row, i) => (
          <RowFields
            key={i}
            row={row}
            index={i}
            isLast={i === rows.length - 1}
            keyPlaceholder={keyPlaceholder}
            valuePlaceholder={valuePlaceholder}
            onUpdate={updateRow}
            onDelete={deleteRow}
          />
        ))}
      </div>
    </div>
  );
}

function RowFields({
  row,
  index,
  isLast,
  keyPlaceholder,
  valuePlaceholder,
  onUpdate,
  onDelete,
}: {
  row: KeyValueItem;
  index: number;
  isLast: boolean;
  keyPlaceholder: string;
  valuePlaceholder: string;
  onUpdate: (index: number, patch: Partial<KeyValueItem>) => void;
  onDelete: (index: number) => void;
}) {
  return (
    <>
      <div
        className="flex items-center justify-center"
        style={{ borderBottom: "1px solid var(--pm-border)" }}
      >
        {!isLast && (
          <input
            type="checkbox"
            checked={row.enabled}
            onChange={(e) => onUpdate(index, { enabled: e.target.checked })}
            className="cursor-pointer"
          />
        )}
      </div>
      <input
        value={row.key}
        onChange={(e) => onUpdate(index, { key: e.target.value })}
        placeholder={keyPlaceholder}
        className="px-2 py-1.5 outline-none bg-transparent text-[12px] font-mono-pm"
        style={{
          borderBottom: "1px solid var(--pm-border)",
          color: row.enabled ? "var(--pm-text)" : "var(--pm-text-muted)",
        }}
      />
      <input
        value={row.value}
        onChange={(e) => onUpdate(index, { value: e.target.value })}
        placeholder={valuePlaceholder}
        className="px-2 py-1.5 outline-none bg-transparent text-[12px] font-mono-pm"
        style={{
          borderBottom: "1px solid var(--pm-border)",
          color: row.enabled ? "var(--pm-text)" : "var(--pm-text-muted)",
        }}
      />
      <div
        className="flex items-center justify-center"
        style={{ borderBottom: "1px solid var(--pm-border)" }}
      >
        {!isLast && (
          <button
            onClick={() => onDelete(index)}
            className="p-1 rounded hover:opacity-100 opacity-50"
            style={{ color: "var(--pm-text-secondary)" }}
            aria-label="Delete row"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </>
  );
}
