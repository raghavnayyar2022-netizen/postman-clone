"use client";

import Modal from "@/components/ui/Modal";
import { LucideIcon } from "lucide-react";

export default function ComingSoonModal({
  isOpen,
  onClose,
  title,
  description,
  icon: Icon,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <Modal title={title} isOpen={isOpen} onClose={onClose} width={420}>
      <div className="flex flex-col items-center text-center py-6">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
          style={{ background: "var(--pm-bg-tertiary)", color: "var(--pm-text-secondary)" }}
        >
          <Icon size={22} />
        </div>
        <p className="text-[13px] font-semibold mb-1" style={{ color: "var(--pm-text)" }}>
          Coming Soon
        </p>
        <p className="text-[12.5px] max-w-xs" style={{ color: "var(--pm-text-muted)" }}>
          {description}
        </p>
      </div>
    </Modal>
  );
}