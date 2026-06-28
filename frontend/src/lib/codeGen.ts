import { RequestTab } from "./types";

function shellEscape(value: string): string {
  // wraps in single quotes, escaping any embedded single quotes the POSIX way
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

function buildAuthHeader(tab: RequestTab): { key: string; value: string } | null {
  if (tab.auth.type === "bearer" && tab.auth.token) {
    return { key: "Authorization", value: `Bearer ${tab.auth.token}` };
  }
  if (tab.auth.type === "basic" && (tab.auth.username || tab.auth.password)) {
    // cURL has native -u support, handled separately in generateCurl
    return null;
  }
  return null;
}

function getEnabledHeaders(tab: RequestTab): { key: string; value: string }[] {
  const headers = tab.headers.filter((h) => h.enabled && h.key);
  const authHeader = buildAuthHeader(tab);
  return authHeader ? [...headers, authHeader] : headers;
}

function getBodyForSnippet(tab: RequestTab): { contentType: string | null; data: string | null } {
  const body = tab.body;
  if (body.mode === "none") return { contentType: null, data: null };

  if (body.mode === "raw") {
    const langMap: Record<string, string> = {
      json: "application/json",
      text: "text/plain",
      xml: "application/xml",
      html: "text/html",
    };
    return {
      contentType: langMap[body.rawLanguage || "json"] || "text/plain",
      data: body.raw || "",
    };
  }

  if (body.mode === "x-www-form-urlencoded") {
    const pairs = (body.urlencoded || [])
      .filter((p) => p.enabled && p.key)
      .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
      .join("&");
    return { contentType: "application/x-www-form-urlencoded", data: pairs };
  }

  if (body.mode === "form-data") {
    // represented separately via -F flags in cURL; fetch uses FormData (handled inline)
    return { contentType: "multipart/form-data", data: null };
  }

  return { contentType: null, data: null };
}

export function generateCurl(tab: RequestTab): string {
  const lines: string[] = [];
  lines.push(`curl --location --request ${tab.method} ${shellEscape(tab.url || "")}`);

  if (tab.auth.type === "basic" && (tab.auth.username || tab.auth.password)) {
    lines.push(`  --user ${shellEscape(`${tab.auth.username || ""}:${tab.auth.password || ""}`)}`);
  }

  for (const h of getEnabledHeaders(tab)) {
    lines.push(`  --header ${shellEscape(`${h.key}: ${h.value}`)}`);
  }

  if (tab.body.mode === "form-data") {
    const fields = (tab.body.formData || []).filter((f) => f.enabled && f.key);
    for (const f of fields) {
      if (f.type === "file") {
        lines.push(`  --form ${shellEscape(`${f.key}=@/path/to/file`)}`);
      } else {
        lines.push(`  --form ${shellEscape(`${f.key}=${f.value}`)}`);
      }
    }
  } else {
    const { contentType, data } = getBodyForSnippet(tab);
    if (contentType && !getEnabledHeaders(tab).some((h) => h.key.toLowerCase() === "content-type")) {
      lines.push(`  --header ${shellEscape(`Content-Type: ${contentType}`)}`);
    }
    if (data !== null && data !== "") {
      lines.push(`  --data ${shellEscape(data)}`);
    }
  }

  return lines.join(" \\\n");
}

export function generateFetch(tab: RequestTab): string {
  const headers = getEnabledHeaders(tab);
  const { contentType, data } = getBodyForSnippet(tab);

  const headerObj: Record<string, string> = {};
  for (const h of headers) headerObj[h.key] = h.value;
  if (contentType && tab.body.mode !== "form-data" && !headerObj["Content-Type"]) {
    headerObj["Content-Type"] = contentType;
  }

  const lines: string[] = [];
  lines.push(`fetch(${JSON.stringify(tab.url || "")}, {`);
  lines.push(`  method: ${JSON.stringify(tab.method)},`);

  if (Object.keys(headerObj).length > 0) {
    lines.push(`  headers: ${JSON.stringify(headerObj, null, 2).split("\n").join("\n  ")},`);
  }

  if (tab.auth.type === "basic" && (tab.auth.username || tab.auth.password)) {
    lines.push(
      `  // Note: fetch has no native Basic Auth option — add an Authorization header instead:`
    );
    lines.push(
      `  // "Authorization": "Basic " + btoa("${tab.auth.username || ""}:${tab.auth.password || ""}")`
    );
  }

  if (tab.body.mode === "form-data") {
    lines.push(`  // body: build a FormData object and append fields/files, then pass it here`);
  } else if (data !== null && data !== "") {
    lines.push(`  body: ${JSON.stringify(data)},`);
  }

  lines.push(`})`);
  lines.push(`  .then((res) => res.json())`);
  lines.push(`  .then((data) => console.log(data));`);

  return lines.join("\n");
}