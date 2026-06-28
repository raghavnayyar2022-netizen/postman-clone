"use client";

import KeyValueTable from "@/components/ui/KeyValueTable";
import { RequestTab } from "@/lib/types";
import { useApp } from "@/store/appStore";

export default function HeadersEditor({ tab }: { tab: RequestTab }) {
  const { updateTab } = useApp();

  return (
    <div className="px-3 py-3">
      <KeyValueTable
        items={tab.headers}
        onChange={(headers) => updateTab(tab.tabId, { headers, isDirty: true })}
        keyPlaceholder="Header key"
        valuePlaceholder="Header value"
      />
    </div>
  );
}
