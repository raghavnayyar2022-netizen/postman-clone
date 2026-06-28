"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { KEYBOARD_SHORTCUTS } from "@/lib/shortcuts";

/** Self-contained: listens for "?" globally and shows itself, so it can be
 *  dropped once near the root without any parent wiring. */
export default function KeyboardShortcutsModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (e.key === "?" && !isTyping) {
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Modal title="Keyboard Shortcuts" isOpen={open} onClose={() => setOpen(false)} width={380}>
      <div className="flex flex-col gap-2">
        {KEYBOARD_SHORTCUTS.map((s) => (
          <div key={s.label} className="flex items-center justify-between">
            <span className="text-[12.5px]" style={{ color: "var(--pm-text)" }}>
              {s.label}
            </span>
            <kbd
              className="text-[11px] font-mono-pm px-2 py-1 rounded"
              style={{ background: "var(--pm-bg-tertiary)", color: "var(--pm-text-secondary)" }}
            >
              {s.keys}
            </kbd>
          </div>
        ))}
      </div>
    </Modal>
  );
}