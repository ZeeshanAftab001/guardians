// In development this is "/api" (Vite proxies it). In production it is the full backend URL.
const BASE = import.meta.env.VITE_API_URL || "/api";
const NO_RETRY = ["/admin/auth/login", "/admin/auth/refresh", "/admin/auth/logout"];

let refreshing = null; // single-flight so parallel 401s trigger only one refresh

function request(path, { method = "GET", body, form, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (body) headers["Content-Type"] = "application/json";
  return fetch(`${BASE}${path}`, {
    method,
    signal,
    headers,
    credentials: "include", // sends the login cookies to the API subdomain
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
}

function refreshSession() {
  refreshing ??= request("/admin/auth/refresh", { method: "POST" }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function parse(res) {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data?.errors; // Laravel validation errors: { field: ["message"] }
    throw err;
  }
  return data;
}

export async function api(path, options = {}) {
  const res = await request(path, options);

  const canRetry = res.status === 401 && path.startsWith("/admin") && !NO_RETRY.includes(path);
  if (canRetry) {
    const refreshed = await refreshSession();
    if (refreshed.ok) return parse(await request(path, options));
    window.dispatchEvent(new Event("auth:expired"));
  }

  return parse(res);
}

export function upload(file, kind = "general") {
  const form = new FormData();
  form.append("image", file);
  form.append("kind", kind); // banner | banner_mobile | logo | favicon | project | gallery | team | general
  return api("/admin/media", { method: "POST", form });
}

/** Download a file from an admin endpoint (the browser can't send the login cookie via a plain link in all setups). */
export async function download(path, filename) {
  let res = await request(path);
  if (res.status === 401 && (await refreshSession()).ok) res = await request(path);
  if (!res.ok) throw new Error(`Download failed (${res.status})`);

  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
