"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { RequestTab } from "@/lib/types";
import { generateCurl, generateFetch } from "@/lib/codeGen";
import toast from "react-hot-toast";

type Lang = "curl" | "fetch";

export default function CodeSnippetModal({
  isOpen,
  onClose,
  tab,
}: {
  isOpen: boolean;
  onClose: () => void;
  tab: RequestTab;
}) {
  const [lang, setLang] = useState<Lang>("curl");

  const code = lang === "curl" ? generateCurl(tab) : generateFetch(tab);

  function copyCode() {
    navigator.clipboard.writeText(code);
    toast.success("Copied to clipboard");
  }

  return (
    <Modal title="Generate Code" isOpen={isOpen} onClose={onClose} width={560}>
      <div className="flex items-center gap-2 mb-3">
        {(["curl", "fetch"] as Lang[]).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className="px-3 py-1.5 rounded text-[12.5px] font-medium"
            style={{
              background: lang === l ? "var(--pm-bg-active)" : "var(--pm-bg-tertiary)",
              color: lang === l ? "var(--pm-orange-dark)" : "var(--pm-text-secondary)",
            }}
          >
            {l === "curl" ? "cURL" : "JavaScript — fetch"}
          </button>
        ))}
        <button
          onClick={copyCode}
          className="ml-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[12px]"
          style={{ border: "1px solid var(--pm-border-strong)", color: "var(--pm-text-secondary)" }}
        >
          <Copy size={12} /> Copy
        </button>
      </div>
      <pre
        className="px-3 py-3 rounded text-[12px] font-mono-pm whitespace-pre-wrap break-all overflow-auto"
        style={{ background: "var(--pm-bg-secondary)", color: "var(--pm-text)", maxHeight: 360 }}
      >
        {code}
      </pre>
    </Modal>
  );
}