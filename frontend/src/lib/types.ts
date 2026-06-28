export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS";

export const HTTP_METHODS: HttpMethod[] = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
];

export interface KeyValueItem {
  key: string;
  value: string;
  enabled: boolean;
}

export interface FormDataItem {
  key: string;
  value: string;
  enabled: boolean;
  type: "text" | "file";
}

export type BodyMode = "none" | "raw" | "form-data" | "x-www-form-urlencoded";
export type RawLanguage = "json" | "text" | "xml" | "html";

export interface RequestBody {
  mode: BodyMode;
  raw?: string;
  rawLanguage?: RawLanguage;
  formData?: FormDataItem[];
  urlencoded?: KeyValueItem[];
}

export type AuthType = "none" | "bearer" | "basic";

export interface RequestAuth {
  type: AuthType;
  token?: string;
  username?: string;
  password?: string;
}

export interface SavedRequest {
  id: string;
  collection_id: string;
  folder_id: string | null;
  name: string;
  method: HttpMethod;
  url: string;
  params: KeyValueItem[];
  headers: KeyValueItem[];
  body: RequestBody;
  auth: RequestAuth;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Folder {
  id: string;
  name: string;
  collection_id: string;
  parent_folder_id: string | null;
  sort_order: number;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
  folders: Folder[];
  requests: SavedRequest[];
}

export interface CollectionListItem {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
  request_count: number;
}

export interface Variable {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
  sort_order: number;
}

export interface Environment {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  variables: Variable[];
}

export interface RunRequestPayload {
  method: HttpMethod;
  url: string;
  params: KeyValueItem[];
  headers: KeyValueItem[];
  body: RequestBody;
  auth: RequestAuth;
  environment_id?: string | null;
  save_to_history?: boolean;
}

export interface RunResponse {
  ok: boolean;
  status_code: number | null;
  status_text: string | null;
  time_ms: number;
  size_bytes: number;
  headers: Record<string, string>;
  body: string;
  resolved_url: string;
  error: string | null;
  history_id: string | null;
}

export interface HistoryEntry {
  id: string;
  method: HttpMethod;
  url: string;
  params: KeyValueItem[];
  headers: KeyValueItem[];
  body: RequestBody;
  auth: RequestAuth;
  environment_id: string | null;
  status_code: number | null;
  response_time_ms: number | null;
  response_size_bytes: number | null;
  response_headers: Record<string, string> | null;
  response_body: string | null;
  error: string | null;
  sent_at: string;
}

/** A request open in a tab — may or may not be saved yet. */
export interface RequestTab {
  tabId: string;
  savedRequestId: string | null;
  collectionId: string | null;
  name: string;
  method: HttpMethod;
  url: string;
  params: KeyValueItem[];
  headers: KeyValueItem[];
  body: RequestBody;
  auth: RequestAuth;
  isDirty: boolean;
  response: RunResponse | null;
  isSending: boolean;
}

export function emptyBody(): RequestBody {
  return { mode: "none", raw: "", rawLanguage: "json", formData: [], urlencoded: [] };
}

export function emptyAuth(): RequestAuth {
  return { type: "none", token: "", username: "", password: "" };
}

export function newKeyValueRow(): KeyValueItem {
  return { key: "", value: "", enabled: true };
}
