import type {
  Collection,
  CollectionListItem,
  Environment,
  Folder,
  HistoryEntry,
  RunRequestPayload,
  RunResponse,
  SavedRequest,
  KeyValueItem,
  RequestBody,
  RequestAuth,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const data = await res.json();
      detail = data.detail || JSON.stringify(data);
    } catch {
      // ignore parse failure, fall back to statusText
    }
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) {
    return undefined as unknown as T;
  }

  return res.json();
}

// ---------------- Collections ----------------

export const api = {
  listCollections: () => request<CollectionListItem[]>("/api/collections"),

  getCollection: (id: string) => request<Collection>(`/api/collections/${id}`),

  createCollection: (name: string, description = "") =>
    request<Collection>("/api/collections", {
      method: "POST",
      body: JSON.stringify({ name, description }),
    }),

  updateCollection: (id: string, data: { name?: string; description?: string }) =>
    request<Collection>(`/api/collections/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteCollection: (id: string) =>
    request<void>(`/api/collections/${id}`, { method: "DELETE" }),

  createFolder: (collectionId: string, name: string, parentFolderId?: string | null) =>
    request<Folder>(`/api/collections/${collectionId}/folders`, {
      method: "POST",
      body: JSON.stringify({ name, parent_folder_id: parentFolderId || null }),
    }),

  updateFolder: (folderId: string, data: Partial<{ name: string; parent_folder_id: string | null; sort_order: number }>) =>
    request<Folder>(`/api/collections/folders/${folderId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteFolder: (folderId: string) =>
    request<void>(`/api/collections/folders/${folderId}`, { method: "DELETE" }),

  createSavedRequest: (
    collectionId: string,
    data: {
      name: string;
      folder_id?: string | null;
      method: string;
      url: string;
      params: KeyValueItem[];
      headers: KeyValueItem[];
      body: RequestBody;
      auth: RequestAuth;
    }
  ) =>
    request<SavedRequest>(`/api/collections/${collectionId}/requests`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getSavedRequest: (requestId: string) =>
    request<SavedRequest>(`/api/collections/requests/${requestId}`),

  updateSavedRequest: (
    requestId: string,
    data: Partial<{
      name: string;
      folder_id: string | null;
      method: string;
      url: string;
      params: KeyValueItem[];
      headers: KeyValueItem[];
      body: RequestBody;
      auth: RequestAuth;
      sort_order: number;
    }>
  ) =>
    request<SavedRequest>(`/api/collections/requests/${requestId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteSavedRequest: (requestId: string) =>
    request<void>(`/api/collections/requests/${requestId}`, { method: "DELETE" }),

  // ---------------- Environments ----------------

  listEnvironments: () => request<Environment[]>("/api/environments"),

  createEnvironment: (name: string, variables: KeyValueItem[] = []) =>
    request<Environment>("/api/environments", {
      method: "POST",
      body: JSON.stringify({ name, variables }),
    }),

  updateEnvironment: (
    id: string,
    data: Partial<{ name: string; is_active: boolean; variables: KeyValueItem[] }>
  ) =>
    request<Environment>(`/api/environments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteEnvironment: (id: string) =>
    request<void>(`/api/environments/${id}`, { method: "DELETE" }),

  // ---------------- History ----------------

  listHistory: (limit = 100) =>
    request<HistoryEntry[]>(`/api/history?limit=${limit}`),

  deleteHistoryEntry: (id: string) =>
    request<void>(`/api/history/${id}`, { method: "DELETE" }),

  clearHistory: () => request<void>("/api/history", { method: "DELETE" }),

  // ---------------- Run ----------------

  run: (payload: RunRequestPayload) =>
    request<RunResponse>("/api/run", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export { ApiError, API_BASE };
