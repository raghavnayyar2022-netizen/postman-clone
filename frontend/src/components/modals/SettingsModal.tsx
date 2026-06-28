"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { useApp } from "@/store/appStore";
import { Sun, Moon } from "lucide-react";
import { KEYBOARD_SHORTCUTS } from "@/lib/shortcuts";

const SECTIONS = [
  { key: "general", label: "General" },
  { key: "themes", label: "Themes" },
  { key: "shortcuts", label: "Keyboard Shortcuts" },
  { key: "data", label: "Data" },
  { key: "about", label: "About" },
];

export default function SettingsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [section, setSection] = useState("general");
  const { theme, toggleTheme } = useApp();

  return (
    <Modal title="Settings" isOpen={isOpen} onClose={onClose} width={600}>
      <div className="flex gap-4" style={{ minHeight: 280 }}>
        <div className="w-36 shrink-0 flex flex-col gap-0.5">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSection(s.key)}
              className="text-left px-2 py-1.5 rounded text-[12.5px]"
              style={{
                background: section === s.key ? "var(--pm-bg-active)" : "transparent",
                color: section === s.key ? "var(--pm-orange-dark)" : "var(--pm-text)",
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {section === "general" && (
          <div className="grow flex items-center justify-center text-center px-4">
            <div>
              <p className="text-[13px] font-medium mb-1" style={{ color: "var(--pm-text)" }}>
                General settings
              </p>
              <p className="text-[12px]" style={{ color: "var(--pm-text-muted)" }}>
                SSL certificate verification, proxy configuration, and request timeout
                controls would live here.
              </p>
            </div>
          </div>
        )}

        {section === "themes" && (
          <div className="grow px-2 pt-2">
            <p className="text-[12px] font-medium mb-3" style={{ color: "var(--pm-text-secondary)" }}>
              Appearance
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => theme !== "light" && toggleTheme()}
                className="flex items-center gap-2 px-3 py-2 rounded text-[12.5px]"
                style={{
                  border: `1px solid ${theme === "light" ? "var(--pm-orange)" : "var(--pm-border-strong)"}`,
                  color: theme === "light" ? "var(--pm-orange-dark)" : "var(--pm-text)",
                }}
              >
                <Sun size={14} /> Light
              </button>
              <button
                onClick={() => theme !== "dark" && toggleTheme()}
                className="flex items-center gap-2 px-3 py-2 rounded text-[12.5px]"
                style={{
                  border: `1px solid ${theme === "dark" ? "var(--pm-orange)" : "var(--pm-border-strong)"}`,
                  color: theme === "dark" ? "var(--pm-orange-dark)" : "var(--pm-text)",
                }}
              >
                <Moon size={14} /> Dark
              </button>
            </div>
          </div>
        )}

        {section === "shortcuts" && (
          <div className="grow px-2 pt-2">
            <p className="text-[12px] font-medium mb-3" style={{ color: "var(--pm-text-secondary)" }}>
              Keyboard Shortcuts
            </p>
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
          </div>
        )}

        {(section === "data" || section === "about") && (
          <div className="grow flex items-center justify-center text-center px-4">
            <div>
              <p className="text-[13px] font-medium mb-1" style={{ color: "var(--pm-text)" }}>
                {SECTIONS.find((s) => s.key === section)?.label}
              </p>
              <p className="text-[12px]" style={{ color: "var(--pm-text-muted)" }}>
                Coming soon.
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}