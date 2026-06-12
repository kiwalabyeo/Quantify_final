import { createClient } from "@supabase/supabase-js";
import { projectId, publicAnonKey } from "/utils/supabase/info";

const supabaseUrl = `https://${projectId}.supabase.co`;
const API_BASE = `${supabaseUrl}/functions/v1/make-server-6a8b4c3d`;

export const supabase = createClient(supabaseUrl, publicAnonKey);

// Shared mutable token — set from onAuthStateChange in the store
let _currentAccessToken: string | null = null;

export function setAccessToken(token: string | null) {
  _currentAccessToken = token;
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${publicAnonKey}`,
  };
  if (_currentAccessToken) {
    headers["X-User-Token"] = _currentAccessToken;
  }
  return headers;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * fetch wrapper that survives edge-function cold starts and transient network
 * blips. A "Failed to fetch" TypeError (or an aborted timeout) is retried with
 * exponential backoff before giving up. Each attempt has its own timeout so a
 * single hung connection can't stall the whole request forever.
 */
async function fetchWithRetry(
  url: string,
  init: RequestInit = {},
  { retries = 3, timeoutMs = 12000 }: { retries?: number; timeoutMs?: number } = {},
): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timer);
      // 5xx usually means the function is still warming up — retry those too.
      if (res.status >= 500 && attempt < retries) {
        lastErr = new Error(`Server responded ${res.status}`);
        await sleep(500 * 2 ** attempt);
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt < retries) {
        await sleep(500 * 2 ** attempt);
        continue;
      }
    }
  }
  throw new Error(
    `Network request to ${url} failed after ${retries + 1} attempts: ${
      lastErr instanceof Error ? lastErr.message : String(lastErr)
    }`,
  );
}

export async function apiSignup(email: string, password: string, name: string, company: string) {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${publicAnonKey}` },
      body: JSON.stringify({ email, password, name, company }),
    });
  } catch {
    throw new Error("Can't reach the server. Please deploy the Supabase edge function from the Make settings page.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Signup failed");
  return data;
}

export async function apiSignin(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return data;
  } catch (err: any) {
    if (err?.message === "Failed to fetch") {
      throw new Error("Can't reach Supabase. Check your connection or deploy the edge function from Make settings.");
    }
    throw err;
  }
}

export async function apiRequestPasswordReset(email: string) {
  const redirectTo = `${window.location.origin}/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw new Error(error.message);
}

export async function apiUpdatePassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}

export async function apiSignout() {
  await supabase.auth.signOut();
  _currentAccessToken = null;
}

export async function apiLoadUserData() {
  const headers = authHeaders();
  console.log("apiLoadUserData: token present =", !!_currentAccessToken);
  const res = await fetchWithRetry(`${API_BASE}/user-data`, { headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("Load user data error:", data.error);
    throw new Error(data.error || `Failed to load user data (HTTP ${res.status})`);
  }
  return data;
}

export async function apiSaveEntries(entries: any[]) {
  const headers = authHeaders();
  const res = await fetchWithRetry(`${API_BASE}/entries`, {
    method: "POST",
    headers,
    body: JSON.stringify({ entries }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Failed to save entries (HTTP ${res.status})`);
  }
}

export async function apiSaveSettings(settings: any) {
  const headers = authHeaders();
  const res = await fetchWithRetry(`${API_BASE}/settings`, {
    method: "POST",
    headers,
    body: JSON.stringify(settings),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Failed to save settings (HTTP ${res.status})`);
  }
}

export async function apiSaveNotifications(notifications: any[]) {
  const headers = authHeaders();
  const res = await fetchWithRetry(`${API_BASE}/notifications`, {
    method: "POST",
    headers,
    body: JSON.stringify({ notifications }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Failed to save notifications (HTTP ${res.status})`);
  }
}

// ──── TEAM ────

export async function apiInviteMember(email: string, name: string, role: string) {
  const headers = authHeaders();
  const res = await fetchWithRetry(`${API_BASE}/invite-member`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email, name, role }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("Invite member error:", data.error);
    throw new Error(data.error || "Invite failed");
  }
  return data;
}

export async function apiLoadTeam() {
  const headers = authHeaders();
  const res = await fetchWithRetry(`${API_BASE}/team`, { headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("Load team error:", data.error);
    throw new Error(data.error || "Failed to load team");
  }
  return data.team || [];
}

export async function apiRemoveMember(memberId: string) {
  const headers = authHeaders();
  const res = await fetchWithRetry(`${API_BASE}/remove-member`, {
    method: "POST",
    headers,
    body: JSON.stringify({ memberId }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    console.error("Remove member error:", data.error);
  }
}

export async function apiUpdateMemberRole(memberId: string, role: string) {
  const headers = authHeaders();
  const res = await fetchWithRetry(`${API_BASE}/update-member-role`, {
    method: "POST",
    headers,
    body: JSON.stringify({ memberId, role }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    console.error("Update role error:", data.error);
  }
}