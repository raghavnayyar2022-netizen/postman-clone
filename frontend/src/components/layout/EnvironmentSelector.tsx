"use client";

import { useState } from "react";
import { ChevronDown, Settings } from "lucide-react";
import { useApp } from "@/store/appStore";
import { api } from "@/lib/api";
import EnvironmentModal from "@/components/modals/EnvironmentModal";

export default function EnvironmentSelector() {
  const { environments, activeEnvironmentId, setActiveEnvironmentId, refreshEnvironments } = useApp();
  const [open, setOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);

  const active = environments.find((e) => e.id === activeEnvironmentId);

  async function selectEnvironment(id: string | null) {
    setActiveEnvironmentId(id);
    setOpen(false);
    if (id) {
      await api.updateEnvironment(id, { is_active: true });
    } else if (active) {
      await api.updateEnvironment(active.id, { is_active: false });
    }
    await refreshEnvironments();
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[12.5px]"
        style={{ border: "1px solid var(--pm-border-strong)", color: "var(--pm-text)", minWidth: 140 }}
      >
        <span className="grow text-left truncate">{active ? active.name : "No Environment"}</span>
        <ChevronDown size={13} style={{ color: "var(--pm-text-secondary)" }} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-9 z-30 rounded shadow-lg py-1 text-[12.5px]"
          style={{ background: "var(--pm-bg)", border: "1px solid var(--pm-border)", minWidth: 200 }}
          onMouseLeave={() => setOpen(false)}
        >
          <button
            className="w-full text-left px-3 py-1.5 hover:opacity-80"
            style={{ color: !active ? "var(--pm-orange)" : "var(--pm-text)" }}
            onClick={() => selectEnvironment(null)}
          >
            No Environment
          </button>
          {environments.map((env) => (
            <button
              key={env.id}
              className="w-full text-left px-3 py-1.5 hover:opacity-80 truncate"
              style={{ color: active?.id === env.id ? "var(--pm-orange)" : "var(--pm-text)" }}
              onClick={() => selectEnvironment(env.id)}
            >
              {env.name}
            </button>
          ))}
          <div style={{ borderTop: "1px solid var(--pm-border)" }} className="mt-1 pt-1">
            <button
              className="w-full flex items-center gap-2 text-left px-3 py-1.5 hover:opacity-80"
              style={{ color: "var(--pm-text-secondary)" }}
              onClick={() => {
                setOpen(false);
                setManageOpen(true);
              }}
            >
              <Settings size={13} /> Manage Environments
            </button>
          </div>
        </div>
      )}

      <EnvironmentModal isOpen={manageOpen} onClose={() => setManageOpen(false)} />
    </div>
  );
}
