"use client";

import { BodyMode, FormDataItem, RawLanguage, RequestTab } from "@/lib/types";
import { useApp } from "@/store/appStore";
import KeyValueTable from "@/components/ui/KeyValueTable";
import { Trash2 } from "lucide-react";

const MODES: { value: BodyMode; label: string }[] = [
  { value: "none", label: "none" },
  { value: "raw", label: "raw" },
  { value: "form-data", label: "form-data" },
  { value: "x-www-form-urlencoded", label: "x-www-form-urlencoded" },
];

const RAW_LANGUAGES: RawLanguage[] = ["json", "text", "xml", "html"];

export default function BodyEditor({ tab }: { tab: RequestTab }) {
  const { updateTab } = useApp();
  const body = tab.body;

  function setMode(mode: BodyMode) {
    updateTab(tab.tabId, { body: { ...body, mode }, isDirty: true });
  }

  function setRaw(raw: string) {
    updateTab(tab.tabId, { body: { ...body, raw }, isDirty: true });
  }

  function setRawLanguage(rawLanguage: RawLanguage) {
    updateTab(tab.tabId, { body: { ...body, rawLanguage }, isDirty: true });
  }

  function formatJson() {
    try {
      const parsed = JSON.parse(body.raw || "");
      setRaw(JSON.stringify(parsed, null, 2));
    } catch {
      // not valid JSON yet, leave as-is
    }
  }

  function setUrlencoded(urlencoded: typeof body.urlencoded) {
    updateTab(tab.tabId, { body: { ...body, urlencoded }, isDirty: true });
  }

  function setFormData(formData: FormDataItem[]) {
    updateTab(tab.tabId, { body: { ...body, formData }, isDirty: true });
  }

  return (
    <div className="px-3 py-3">
      <div className="flex items-center gap-4 mb-2">
        {MODES.map((m) => (
          <label key={m.value} className="flex items-center gap-1.5 text-[12.5px] cursor-pointer">
            <input
              type="radio"
              name={`body-mode-${tab.tabId}`}
              checked={body.mode === m.value}
              onChange={() => setMode(m.value)}
            />
            <span style={{ color: "var(--pm-text)" }}>{m.label}</span>
          </label>
        ))}

        {body.mode === "raw" && (
          <select
            value={body.rawLanguage || "json"}
            onChange={(e) => setRawLanguage(e.target.value as RawLanguage)}
            className="ml-auto text-[12px] px-2 py-1 rounded outline-none"
            style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
          >
            {RAW_LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l.toUpperCase()}
              </option>
            ))}
          </select>
        )}
      </div>

      {body.mode === "none" && (
        <p className="text-[12px] py-6 text-center" style={{ color: "var(--pm-text-muted)" }}>
          This request does not have a body
        </p>
      )}

      {body.mode === "raw" && (
        <div>
          {body.rawLanguage === "json" && (
            <button
              onClick={formatJson}
              className="text-[11px] mb-1.5 hover:opacity-70"
              style={{ color: "var(--pm-orange)" }}
            >
              Beautify JSON
            </button>
          )}
          <textarea
            value={body.raw || ""}
            onChange={(e) => setRaw(e.target.value)}
            rows={12}
            placeholder={body.rawLanguage === "json" ? '{\n  "key": "value"\n}' : "Request body"}
            className="w-full px-3 py-2 rounded text-[12.5px] font-mono-pm outline-none resize-y"
            style={{
              border: "1px solid var(--pm-border-strong)",
              background: "var(--pm-bg-secondary)",
              color: "var(--pm-text)",
            }}
            spellCheck={false}
          />
        </div>
      )}

      {body.mode === "x-www-form-urlencoded" && (
        <KeyValueTable
          items={body.urlencoded || []}
          onChange={setUrlencoded}
          keyPlaceholder="Key"
          valuePlaceholder="Value"
        />
      )}

      {body.mode === "form-data" && (
        <FormDataEditor items={body.formData || []} onChange={setFormData} />
      )}
    </div>
  );
}

function FormDataEditor({
  items,
  onChange,
}: {
  items: FormDataItem[];
  onChange: (items: FormDataItem[]) => void;
}) {
  const rows: FormDataItem[] =
    items.length === 0 || items[items.length - 1].key !== ""
      ? [...items, { key: "", value: "", enabled: true, type: "text" }]
      : items;

  function updateRow(index: number, patch: Partial<FormDataItem>) {
    const next = rows.map((r, i) => (i === index ? { ...r, ...patch } : r));
    const trimmed = next.filter((r, i) => i === next.length - 1 || r.key !== "");
    onChange(trimmed);
  }

  function deleteRow(index: number) {
    onChange(rows.filter((_, i) => i !== index));
  }

  return (
    <div>
      <div className="grid text-[12px]" style={{ gridTemplateColumns: "32px 1fr 70px 1fr 32px" }}>
        <div></div>
        <div className="px-2 py-1.5 font-medium uppercase text-[10px]" style={{ color: "var(--pm-text-muted)" }}>
          Key
        </div>
        <div className="px-2 py-1.5 font-medium uppercase text-[10px]" style={{ color: "var(--pm-text-muted)" }}>
          Type
        </div>
        <div className="px-2 py-1.5 font-medium uppercase text-[10px]" style={{ color: "var(--pm-text-muted)" }}>
          Value
        </div>
        <div></div>

        {rows.map((row, i) => {
          const isLast = i === rows.length - 1;
          return (
            <div className="contents" key={i}>
              <div className="flex items-center justify-center" style={{ borderBottom: "1px solid var(--pm-border)" }}>
                {!isLast && (
                  <input
                    type="checkbox"
                    checked={row.enabled}
                    onChange={(e) => updateRow(i, { enabled: e.target.checked })}
                  />
                )}
              </div>
              <input
                value={row.key}
                onChange={(e) => updateRow(i, { key: e.target.value })}
                placeholder="Key"
                className="px-2 py-1.5 outline-none bg-transparent text-[12px] font-mono-pm"
                style={{ borderBottom: "1px solid var(--pm-border)", color: "var(--pm-text)" }}
              />
              <select
                value={row.type}
                onChange={(e) => updateRow(i, { type: e.target.value as "text" | "file" })}
                className="px-1 py-1.5 outline-none bg-transparent text-[11.5px]"
                style={{ borderBottom: "1px solid var(--pm-border)", color: "var(--pm-text-secondary)" }}
                disabled={isLast}
              >
                <option value="text">Text</option>
                <option value="file">File</option>
              </select>
              {row.type === "file" ? (
                <div
                  className="px-2 py-1.5 text-[11px] flex items-center"
                  style={{ borderBottom: "1px solid var(--pm-border)", color: "var(--pm-text-muted)" }}
                >
                  File upload (not persisted in this demo)
                </div>
              ) : (
                <input
                  value={row.value}
                  onChange={(e) => updateRow(i, { value: e.target.value })}
                  placeholder="Value"
                  className="px-2 py-1.5 outline-none bg-transparent text-[12px] font-mono-pm"
                  style={{ borderBottom: "1px solid var(--pm-border)", color: "var(--pm-text)" }}
                />
              )}
              <div className="flex items-center justify-center" style={{ borderBottom: "1px solid var(--pm-border)" }}>
                {!isLast && (
                  <button onClick={() => deleteRow(i)} style={{ color: "var(--pm-text-secondary)" }}>
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
