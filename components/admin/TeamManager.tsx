"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi, buttonClass, inputClass, panelClass, primaryClass } from "./ui";

type User = { id: string; username: string; role: string; active: boolean; last_login_at: string | null };
type Credentials = { username: string; password: string };

export function TeamManager() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("REVIEWER");
  const [issued, setIssued] = useState<Credentials | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setUsers((await adminApi<{ users: User[] }>("/api/admin/team")).users);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function send(method: "POST" | "PATCH", body: Record<string, string>) {
    setBusy(true);
    setError("");
    setIssued(null);
    try {
      const data = await adminApi<{ username: string; password?: string }>("/api/admin/team", method, body);
      if (data.password) setIssued({ username: data.username, password: data.password });
      if (method === "POST") setUsername("");
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send("POST", { username, role });
        }}
        className={`${panelClass} flex flex-wrap items-end gap-3`}
      >
        <label className="min-w-48 flex-1 text-xs text-white/70">
          <span className="mb-1 block">Username</span>
          <input required value={username} onChange={(e) => setUsername(e.target.value)} autoCapitalize="none" autoComplete="off" className={`${inputClass} w-full`} />
        </label>
        <label className="text-xs text-white/70">
          <span className="mb-1 block">Role</span>
          <select value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
            <option value="REVIEWER">Reviewer</option>
            <option value="OWNER">Owner</option>
          </select>
        </label>
        <button type="submit" disabled={busy} className={primaryClass}>Add person</button>
      </form>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {issued && (
        <div role="status" className="rounded border border-violet-400/50 bg-violet-500/10 p-5 text-sm text-white">
          <p className="mb-2">Send this to {issued.username} privately. The password is shown only once.</p>
          <p className="break-all font-mono">{issued.username} / {issued.password}</p>
        </div>
      )}

      {users && (
        <ul className="divide-y divide-white/10 rounded border border-white/10">
          {users.length === 0 && <li className="p-5 text-sm text-white/60">No personal accounts yet.</li>}
          {users.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div>
                <p className={u.active ? "text-white" : "text-white/50 line-through"}>{u.username}</p>
                <p className="text-xs text-white/60">
                  {u.role.toLowerCase()} · {u.active ? "active" : "disabled"} ·{" "}
                  {u.last_login_at ? `last sign-in ${new Date(u.last_login_at).toLocaleString()}` : "never signed in"}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" disabled={busy} onClick={() => send("PATCH", { id: u.id, action: "reset" })} className={buttonClass}>New password</button>
                <button type="button" disabled={busy} onClick={() => send("PATCH", { id: u.id, action: u.active ? "disable" : "enable" })} className={buttonClass}>
                  {u.active ? "Disable" : "Enable"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
