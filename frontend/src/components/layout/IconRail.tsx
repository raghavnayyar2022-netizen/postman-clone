"use client";

import { useState } from "react";
import {
  Boxes,
  Server,
  FileText,
  Activity,
  Users,
  User,
} from "lucide-react";
import ComingSoonModal from "@/components/modals/ComingSoonModal";

type ModalKey = "mockServers" | "apiDocs" | "monitors" | "team" | "account" | null;

const ITEMS: {
  key: ModalKey;
  icon: typeof Boxes;
  label: string;
  title: string;
  description: string;
}[] = [
  {
    key: "mockServers",
    icon: Server,
    label: "Mock Servers",
    title: "Mock Servers",
    description:
      "Create mock servers that simulate API responses without a real backend — useful for frontend development before an API is ready.",
  },
  {
    key: "apiDocs",
    icon: FileText,
    label: "API Docs",
    title: "API Documentation",
    description:
      "Auto-generate shareable, browsable documentation from your collections, including example requests and responses.",
  },
  {
    key: "monitors",
    icon: Activity,
    label: "Monitors",
    title: "Monitors",
    description:
      "Schedule collections to run automatically on an interval, with uptime and response-time tracking plus alerting on failures.",
  },
  {
    key: "team",
    icon: Users,
    label: "Team",
    title: "Team Workspaces",
    description:
      "Invite teammates, share collections and environments, and collaborate in real time within a shared workspace.",
  },
];

export default function IconRail() {
  const [openModal, setOpenModal] = useState<ModalKey>(null);
  const activeItem = ITEMS.find((i) => i.key === openModal);

  return (
    <div
      className="flex flex-col items-center py-2 gap-1 shrink-0"
      style={{ width: 44, borderRight: "1px solid var(--pm-border)", background: "var(--pm-bg-sidebar)" }}
    >
      <button
        className="w-8 h-8 rounded flex items-center justify-center mb-1"
        style={{ background: "var(--pm-bg-active)", color: "var(--pm-orange)" }}
        title="Collections (current view)"
      >
        <Boxes size={16} />
      </button>

      {ITEMS.map((item) => (
        <button
          key={item.key}
          onClick={() => setOpenModal(item.key)}
          className="w-8 h-8 rounded flex items-center justify-center hover:opacity-70"
          style={{ color: "var(--pm-text-secondary)" }}
          title={item.label}
        >
          <item.icon size={16} />
        </button>
      ))}

      <div className="grow" />

      <button
        onClick={() => setOpenModal("account")}
        className="w-8 h-8 rounded flex items-center justify-center hover:opacity-70 mb-1"
        style={{ color: "var(--pm-text-secondary)" }}
        title="Account"
      >
        <User size={16} />
      </button>

      {activeItem && (
        <ComingSoonModal
          isOpen={true}
          onClose={() => setOpenModal(null)}
          title={activeItem.title}
          description={activeItem.description}
          icon={activeItem.icon}
        />
      )}

      {openModal === "account" && (
        <ComingSoonModal
          isOpen={true}
          onClose={() => setOpenModal(null)}
          title="Account"
          description="Real user authentication isn't implemented in this demo — every request runs as a single default workspace user."
          icon={User}
        />
      )}
    </div>
  );
}