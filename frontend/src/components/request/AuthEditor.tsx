"use client";

import { AuthType, RequestTab } from "@/lib/types";
import { useApp } from "@/store/appStore";

const AUTH_TYPES: { value: AuthType; label: string }[] = [
  { value: "none", label: "No Auth" },
  { value: "bearer", label: "Bearer Token" },
  { value: "basic", label: "Basic Auth" },
];

export default function AuthEditor({ tab }: { tab: RequestTab }) {
  const { updateTab } = useApp();
  const auth = tab.auth;

  function setAuth(patch: Partial<typeof auth>) {
    updateTab(tab.tabId, { auth: { ...auth, ...patch }, isDirty: true });
  }

  return (
    <div className="px-3 py-3 flex gap-6">
      <div className="w-44 shrink-0">
        <label className="block text-[11.5px] font-medium mb-1.5 uppercase" style={{ color: "var(--pm-text-muted)" }}>
          Type
        </label>
        <select
          value={auth.type}
          onChange={(e) => setAuth({ type: e.target.value as AuthType })}
          className="w-full px-2.5 py-1.5 rounded text-[12.5px] outline-none"
          style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
        >
          {AUTH_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grow max-w-md">
        {auth.type === "none" && (
          <p className="text-[12px] py-2" style={{ color: "var(--pm-text-muted)" }}>
            This request does not use authorization.
          </p>
        )}

        {auth.type === "bearer" && (
          <div>
            <label className="block text-[11.5px] font-medium mb-1.5 uppercase" style={{ color: "var(--pm-text-muted)" }}>
              Token
            </label>
            <input
              value={auth.token || ""}
              onChange={(e) => setAuth({ token: e.target.value })}
              placeholder="{{auth_token}} or a literal token"
              className="w-full px-2.5 py-1.5 rounded text-[12.5px] font-mono-pm outline-none"
              style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
            />
          </div>
        )}

        {auth.type === "basic" && (
          <div className="flex flex-col gap-2.5">
            <div>
              <label className="block text-[11.5px] font-medium mb-1.5 uppercase" style={{ color: "var(--pm-text-muted)" }}>
                Username
              </label>
              <input
                value={auth.username || ""}
                onChange={(e) => setAuth({ username: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded text-[12.5px] font-mono-pm outline-none"
                style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium mb-1.5 uppercase" style={{ color: "var(--pm-text-muted)" }}>
                Password
              </label>
              <input
                type="password"
                value={auth.password || ""}
                onChange={(e) => setAuth({ password: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded text-[12.5px] font-mono-pm outline-none"
                style={{ border: "1px solid var(--pm-border-strong)", background: "var(--pm-bg)" }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
