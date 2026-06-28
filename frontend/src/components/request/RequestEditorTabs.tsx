"use client";

import { useState } from "react";
import { RequestTab } from "@/lib/types";
import ParamsEditor from "@/components/request/ParamsEditor";
import HeadersEditor from "@/components/request/HeadersEditor";
import BodyEditor from "@/components/request/BodyEditor";
import AuthEditor from "@/components/request/AuthEditor";

type SectionTab = "params" | "headers" | "body" | "auth";

export default function RequestEditorTabs({ tab }: { tab: RequestTab }) {
  const [section, setSection] = useState<SectionTab>("params");

  const enabledHeaderCount = tab.headers.filter((h) => h.enabled && h.key).length;
  const enabledParamCount = tab.params.filter((p) => p.enabled && p.key).length;
  const hasBody = tab.body.mode !== "none";
  const hasAuth = tab.auth.type !== "none";

  const sections: { key: SectionTab; label: string; badge?: number | boolean }[] = [
    { key: "params", label: "Params", badge: enabledParamCount || undefined },
    { key: "headers", label: "Headers", badge: enabledHeaderCount || undefined },
    { key: "body", label: "Body", badge: hasBody },
    { key: "auth", label: "Auth", badge: hasAuth },
  ];

  return (
    <div className="flex flex-col grow min-h-0">
      <div className="flex items-center gap-4 px-3" style={{ borderBottom: "1px solid var(--pm-border)" }}>
        {sections.map((s) => (
          <button
            key={s.key}
            onClick={() => setSection(s.key)}
            className="relative py-2.5 text-[12.5px] font-medium flex items-center gap-1.5"
            style={{
              color: section === s.key ? "var(--pm-orange)" : "var(--pm-text-secondary)",
              borderBottom: section === s.key ? "2px solid var(--pm-orange)" : "2px solid transparent",
            }}
          >
            {s.label}
            {typeof s.badge === "number" && (
              <span
                className="text-[10px] px-1.5 rounded-full font-semibold"
                style={{ background: "var(--pm-orange-light)", color: "var(--pm-orange-dark)" }}
              >
                {s.badge}
              </span>
            )}
            {s.badge === true && (
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--pm-orange)" }} />
            )}
          </button>
        ))}
      </div>

      <div className="grow overflow-y-auto min-h-0">
        {section === "params" && <ParamsEditor tab={tab} />}
        {section === "headers" && <HeadersEditor tab={tab} />}
        {section === "body" && <BodyEditor tab={tab} />}
        {section === "auth" && <AuthEditor tab={tab} />}
      </div>
    </div>
  );
}
