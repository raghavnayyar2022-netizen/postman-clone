"use client";

import { Sun, Moon, Settings } from "lucide-react";
import { useApp } from "@/store/appStore";
import EnvironmentSelector from "@/components/layout/EnvironmentSelector";
import { useState } from "react";
import SettingsModal from "@/components/modals/SettingsModal";

export default function TopBar() {
  const { theme, toggleTheme } = useApp();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div
      className="flex items-center justify-between px-3 h-12 shrink-0"
      style={{ borderBottom: "1px solid var(--pm-border)", background: "var(--pm-bg)" }}
    >
      <div className="flex items-center gap-2">
        <div
          className="w-6 h-6 rounded flex items-center justify-center text-white font-bold text-[13px]"
          style={{ background: "var(--pm-orange)" }}
        >
          P
        </div>
        <span className="text-[13.5px] font-semibold" style={{ color: "var(--pm-text)" }}>
          API Client
        </span>
        <span
          className="text-[11px] px-1.5 py-0.5 rounded ml-1"
          style={{ background: "var(--pm-bg-tertiary)", color: "var(--pm-text-muted)" }}
        >
          My Workspace
        </span>
      </div>

      <div className="flex items-center gap-2">
        <EnvironmentSelector />
        <button
          onClick={toggleTheme}
          className="p-2 rounded hover:opacity-70"
          style={{ color: "var(--pm-text-secondary)" }}
          title="Toggle theme"
        >
          {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
        </button>
        <button
          onClick={() => setSettingsOpen(true)}
          className="p-2 rounded hover:opacity-70"
          style={{ color: "var(--pm-text-secondary)" }}
          title="Settings"
        >
          <Settings size={15} />
        </button>
      </div>

      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
