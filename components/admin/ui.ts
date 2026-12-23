// Shared by the admin forms and tables, so they stay identical.
export const inputClass =
  "min-h-10 rounded border border-white/15 bg-black/40 px-3 text-sm text-white placeholder:text-white/40 focus:border-violet-500/70 focus:outline-none";
export const buttonClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded border border-white/15 px-4 text-sm text-white/80 hover:border-white/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40";
export const primaryClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded bg-white px-4 text-sm font-semibold text-black hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40";
export const panelClass = "rounded border border-white/10 bg-[#111111] p-5";

/** JSON request that throws the server's message, and goes to sign-in when the session ended. */
export async function adminApi<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) window.location.href = `/admin/login?next=${window.location.pathname}`;
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status}).`);
  return json as T;
}
