"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { v4 as uuidv4 } from "uuid";
import { api } from "@/lib/api";
import {
  Collection,
  CollectionListItem,
  Environment,
  HistoryEntry,
  RequestTab,
  SavedRequest,
  emptyAuth,
  emptyBody,
} from "@/lib/types";

interface AppState {
  // collections
  collections: CollectionListItem[];
  collectionDetails: Record<string, Collection>;
  loadingCollections: boolean;

  // environments
  environments: Environment[];
  activeEnvironmentId: string | null;
  loadingEnvironments: boolean;

  // history
  history: HistoryEntry[];
  loadingHistory: boolean;

  // tabs
  tabs: RequestTab[];
  activeTabId: string | null;

  // ui
  sidebarTab: "collections" | "history";
  theme: "light" | "dark";
}

interface AppContextValue extends AppState {
  refreshCollections: () => Promise<void>;
  refreshCollection: (id: string) => Promise<void>;
  refreshEnvironments: () => Promise<void>;
  refreshHistory: () => Promise<void>;

  setActiveEnvironmentId: (id: string | null) => void;
  setSidebarTab: (tab: "collections" | "history") => void;
  toggleTheme: () => void;

  openNewTab: () => void;
  openSavedRequestTab: (req: SavedRequest) => void;
  openHistoryTab: (entry: HistoryEntry) => void;
  closeTab: (tabId: string) => void;
  setActiveTabId: (tabId: string) => void;
  updateTab: (tabId: string, patch: Partial<RequestTab>) => void;

  activeTab: RequestTab | null;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeBlankTab(): RequestTab {
  return {
    tabId: uuidv4(),
    savedRequestId: null,
    collectionId: null,
    name: "Untitled Request",
    method: "GET",
    url: "",
    params: [],
    headers: [],
    body: emptyBody(),
    auth: emptyAuth(),
    isDirty: false,
    response: null,
    isSending: false,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [collections, setCollections] = useState<CollectionListItem[]>([]);
  const [collectionDetails, setCollectionDetails] = useState<Record<string, Collection>>({});
  const [loadingCollections, setLoadingCollections] = useState(true);

  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [activeEnvironmentId, setActiveEnvironmentId] = useState<string | null>(null);
  const [loadingEnvironments, setLoadingEnvironments] = useState(true);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const [tabs, setTabs] = useState<RequestTab[]>([]);
  const [activeTabId, setActiveTabIdState] = useState<string | null>(null);

  const [sidebarTab, setSidebarTab] = useState<"collections" | "history">("collections");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    return window.localStorage.getItem("pm-theme") === "dark" ? "dark" : "light";
  });

  const initialized = useRef(false);

  const refreshCollections = useCallback(async () => {
    setLoadingCollections(true);
    try {
      const list = await api.listCollections();
      setCollections(list);
    } finally {
      setLoadingCollections(false);
    }
  }, []);

  const refreshCollection = useCallback(async (id: string) => {
    const detail = await api.getCollection(id);
    setCollectionDetails((prev) => ({ ...prev, [id]: detail }));
  }, []);

  const refreshEnvironments = useCallback(async () => {
    setLoadingEnvironments(true);
    try {
      const list = await api.listEnvironments();
      setEnvironments(list);
      const active = list.find((e) => e.is_active);
      if (active) setActiveEnvironmentId(active.id);
    } finally {
      setLoadingEnvironments(false);
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const list = await api.listHistory(200);
      setHistory(list);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    refreshCollections();
    refreshEnvironments();
    refreshHistory();
  }, [refreshCollections, refreshEnvironments, refreshHistory]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    window.localStorage.setItem("pm-theme", theme);
  }, [theme]);

  // load every collection's full detail once the list is known, so the
  // sidebar tree can render folders/requests without per-click fetches
  useEffect(() => {
    collections.forEach((c) => {
      if (!collectionDetails[c.id]) {
        refreshCollection(c.id);
      }
    });
  }, [collections, collectionDetails, refreshCollection]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  const openNewTab = useCallback(() => {
    const tab = makeBlankTab();
    setTabs((prev) => [...prev, tab]);
    setActiveTabIdState(tab.tabId);
  }, []);

  const openSavedRequestTab = useCallback(
    (req: SavedRequest) => {
      // if this saved request is already open, just focus it
      const existing = tabs.find((t) => t.savedRequestId === req.id);
      if (existing) {
        setActiveTabIdState(existing.tabId);
        return;
      }
      const tab: RequestTab = {
        tabId: uuidv4(),
        savedRequestId: req.id,
        collectionId: req.collection_id,
        name: req.name,
        method: req.method,
        url: req.url,
        params: req.params,
        headers: req.headers,
        body: req.body,
        auth: req.auth,
        isDirty: false,
        response: null,
        isSending: false,
      };
      setTabs((prev) => [...prev, tab]);
      setActiveTabIdState(tab.tabId);
    },
    [tabs]
  );

  const openHistoryTab = useCallback((entry: HistoryEntry) => {
    const tab: RequestTab = {
      tabId: uuidv4(),
      savedRequestId: null,
      collectionId: null,
      name: `${entry.method} ${entry.url}`,
      method: entry.method,
      url: entry.url,
      params: entry.params,
      headers: entry.headers,
      body: entry.body,
      auth: entry.auth,
      isDirty: false,
      response: entry.status_code
        ? {
            ok: !entry.error,
            status_code: entry.status_code,
            status_text: null,
            time_ms: entry.response_time_ms || 0,
            size_bytes: entry.response_size_bytes || 0,
            headers: entry.response_headers || {},
            body: entry.response_body || "",
            resolved_url: entry.url,
            error: entry.error,
            history_id: entry.id,
          }
        : null,
      isSending: false,
    };
    setTabs((prev) => [...prev, tab]);
    setActiveTabIdState(tab.tabId);
  }, []);

  const closeTab = useCallback(
    (tabId: string) => {
      setTabs((prev) => {
        const idx = prev.findIndex((t) => t.tabId === tabId);
        const next = prev.filter((t) => t.tabId !== tabId);
        if (activeTabId === tabId) {
          const fallback = next[idx] || next[idx - 1] || next[next.length - 1];
          setActiveTabIdState(fallback ? fallback.tabId : null);
        }
        return next;
      });
    },
    [activeTabId]
  );

  const setActiveTabId = useCallback((tabId: string) => {
    setActiveTabIdState(tabId);
  }, []);

  const updateTab = useCallback((tabId: string, patch: Partial<RequestTab>) => {
    setTabs((prev) =>
      prev.map((t) => (t.tabId === tabId ? { ...t, ...patch } : t))
    );
  }, []);

  const activeTab = tabs.find((t) => t.tabId === activeTabId) || null;

  const value: AppContextValue = {
    collections,
    collectionDetails,
    loadingCollections,
    environments,
    activeEnvironmentId,
    loadingEnvironments,
    history,
    loadingHistory,
    tabs,
    activeTabId,
    sidebarTab,
    theme,
    refreshCollections,
    refreshCollection,
    refreshEnvironments,
    refreshHistory,
    setActiveEnvironmentId,
    setSidebarTab,
    toggleTheme,
    openNewTab,
    openSavedRequestTab,
    openHistoryTab,
    closeTab,
    setActiveTabId,
    updateTab,
    activeTab,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
