"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({
  title,
  isOpen,
  onClose,
  children,
  footer,
  width = 480,
}: {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      document.addEventListener("keydown", onKey);
    }
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.4)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="rounded-lg shadow-2xl flex flex-col"
        style={{
          width,
          maxHeight: "85vh",
          background: "var(--pm-bg)",
          border: "1px solid var(--pm-border)",
        }}
      >
        <div
          className="flex items-center justify-between px-4 py-3 shrink-0"
          style={{ borderBottom: "1px solid var(--pm-border)" }}
        >
          <h2 className="text-[14px] font-semibold" style={{ color: "var(--pm-text)" }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:opacity-70"
            style={{ color: "var(--pm-text-secondary)" }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <div className="px-4 py-4 overflow-y-auto grow">{children}</div>
        {footer && (
          <div
            className="px-4 py-3 flex justify-end gap-2 shrink-0"
            style={{ borderTop: "1px solid var(--pm-border)" }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
