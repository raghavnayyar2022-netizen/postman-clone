"use client";

import KeyValueTable from "@/components/ui/KeyValueTable";
import { KeyValueItem, RequestTab } from "@/lib/types";
import { useApp } from "@/store/appStore";

/** Parses the query string portion of a URL into KeyValueItem rows.
 *  Preserves `enabled` state from existingParams for keys that already existed,
 *  so toggling a param off and lightly editing the URL doesn't silently re-enable it. */
function parseParamsFromUrl(url: string, existingParams: KeyValueItem[] = []): KeyValueItem[] {
  const qIndex = url.indexOf("?");
  if (qIndex === -1) return [];
  const queryString = url.slice(qIndex + 1);
  if (!queryString) return [];
  return queryString.split("&").filter(Boolean).map((pair) => {
    const [key, ...rest] = pair.split("=");
    const decodedKey = decodeURIComponent(key || "");
    const decodedValue = decodeURIComponent(rest.join("=") || "");
    const existing = existingParams.find((p) => p.key === decodedKey);
    return {
      key: decodedKey,
      value: decodedValue,
      enabled: existing ? existing.enabled : true,
    };
  });
}

/** Rebuilds the URL's query string from KeyValueItem rows, preserving the base. */
function buildUrlWithParams(url: string, params: KeyValueItem[]): string {
  const qIndex = url.indexOf("?");
  const base = qIndex === -1 ? url : url.slice(0, qIndex);
  const enabledWithKey = params.filter((p) => p.key !== "");
  if (enabledWithKey.length === 0) return base;
  const queryString = enabledWithKey
    .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
    .join("&");
  return `${base}?${queryString}`;
}

export default function ParamsEditor({ tab }: { tab: RequestTab }) {
  const { updateTab } = useApp();

  function handleChange(params: KeyValueItem[]) {
    const newUrl = buildUrlWithParams(tab.url, params);
    updateTab(tab.tabId, { params, url: newUrl, isDirty: true });
  }

  return (
    <div className="px-3 py-3">
      <p className="text-[11.5px] mb-2" style={{ color: "var(--pm-text-muted)" }}>
        Query params are synced with the URL above.
      </p>
      <KeyValueTable items={tab.params} onChange={handleChange} keyPlaceholder="Param key" valuePlaceholder="Param value" />
    </div>
  );
}

export { parseParamsFromUrl, buildUrlWithParams };
