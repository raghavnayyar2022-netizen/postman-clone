"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import KeyValueTable from "@/components/ui/KeyValueTable";
import { useApp } from "@/store/appStore";
import { api } from "@/lib/api";
import { Environment, KeyValueItem } from "@/lib/types";
import toast from "react-hot-toast";

export default function EnvironmentModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { environments, refreshEnvironments } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftVars, setDraftVars] = useState<KeyValueItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen && environments.length > 0 && !selectedId) {
      selectEnv(environments[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, environments]);

  function selectEnv(env: Environment) {
    setSelectedId(env.id);
    setDraftName(env.name);
    setDraftVars(env.variables.map((v) => ({ key: v.key, value: v.value, enabled: v.enabled })));
  }

  async function handleCreate() {
    const env = await api.createEnvironment("New Environment", []);
    await refreshEnvironments();
    selectEnv(env);
  }

  async function handleSave() {
    if (!selectedId) return;
    setSaving(true);
    try {
      await api.updateEnvironment(selectedId, {
        name: draftName.trim() || "Untitled Environment",
        variables: draftVars.filter((v) => v.key.trim() !== ""),
      });
      await refreshEnvironments();
      toast.success("Environment saved");
    } catch {
      toast.error("Failed to save environment");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this environment?")) return;
    await api.deleteEnvironment(id);
    await refreshEnvironments();
    setSelectedId(null);
  }

  return (
    <Modal title="Manage Environments" isOpen={isOpen} onClose={onClose} width={680}>
      <div className="flex gap-4" style={{ minHeight: 320 }}>
        {/* env list */}
        <div className="w-40 shrink-0" style={{ borderRight: "1px solid var(--pm-border)" }}>
          <button
            onClick={handleCreate}
            className="flex items-center gap-1 text-[12px] font-medium mb-2 hover:opacity-80"
            style={{ color: "var(--pm-orange)" }}
          >
            <Plus size={13} /> New environment
          </button>
          <div className="flex flex-col gap-0.5">
            {environments.map((env) => (
              <button
                key={env.id}
                onClick={() => selectEnv(env)}
                className="flex items-center justify-between gap-1 px-2 py-1.5 rounded text-[12.5px] text-left group"
                style={{
                  background: selectedId === env.id ? "var(--pm-bg-active)" : "transparent",
                  color: selectedId === env.id ? "var(--pm-orange-dark)" : "var(--pm-text)",
                }}
              >
                <span className="truncate">{env.name}</span>
                <Trash2
                  size={12}
                  className="opacity-0 group-hover:opacity-60 shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(env.id);
                  }}
                />
              </button>
            ))}
            {environments.length === 0 && (
              <p className="text-[11.5px] px-1" style={{ color: "var(--pm-text-muted)" }}>
                No environments yet
              </p>
            )}
          </div>
        </div>

        {/* editor */}
        <div className="grow min-w-0">
          {selectedId ? (
            <>
              <input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full px-2.5 py-1.5 mb-3 rounded text-[13px] font-medium outline-none"
                style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
              />
              <KeyValueTable
                items={draftVars}
                onChange={setDraftVars}
                keyPlaceholder="Variable name"
                valuePlaceholder="Value"
              />
              <button
                onClick={handleSave}
                disabled={saving}
                className="mt-3 px-3 py-1.5 text-[13px] rounded font-medium text-white disabled:opacity-60"
                style={{ background: "var(--pm-orange)" }}
              >
                Save environment
              </button>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-[12.5px]" style={{ color: "var(--pm-text-muted)" }}>
              Select or create an environment
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
