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
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: "https://quantify-final-taupe.vercel.app/reset-password",
  });
  if (error) throw new Error(error.message);
}

export async function apiSignInWithOAuth(provider: "google" | "github") {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: "https://quantify-final-taupe.vercel.app/signin",
    },
  });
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
  const res = await fetch(`${API_BASE}/user-data`, { headers });
  const data = await res.json();
  if (!res.ok) {
    console.error("Load user data error:", data.error);
    throw new Error(data.error || "Failed to load user data");
  }
  return data;
}

export async function apiSaveEntries(entries: any[]) {
  const headers = authHeaders();
  const res = await fetch(`${API_BASE}/entries`, {
    method: "POST",
    headers,
    body: JSON.stringify({ entries }),
  });
  if (!res.ok) {
    const data = await res.json();
    console.error("Save entries error:", data.error);
  }
}

export async function apiSaveSettings(settings: any) {
  const headers = authHeaders();
  const res = await fetch(`${API_BASE}/settings`, {
    method: "POST",
    headers,
    body: JSON.stringify(settings),
  });
  if (!res.ok) {
    const data = await res.json();
    console.error("Save settings error:", data.error);
  }
}

export async function apiSaveNotifications(notifications: any[]) {
  const headers = authHeaders();
  const res = await fetch(`${API_BASE}/notifications`, {
    method: "POST",
    headers,
    body: JSON.stringify({ notifications }),
  });
  if (!res.ok) {
    const data = await res.json();
    console.error("Save notifications error:", data.error);
  }
}

// ──── TEAM ────

export async function apiInviteMember(email: string, name: string, role: string) {
  const headers = authHeaders();
  const res = await fetch(`${API_BASE}/invite-member`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email, name, role }),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Invite member error:", data.error);
    throw new Error(data.error || "Invite failed");
  }
  return data;
}

export async function apiLoadTeam() {
  const headers = authHeaders();
  const res = await fetch(`${API_BASE}/team`, { headers });
  const data = await res.json();
  if (!res.ok) {
    console.error("Load team error:", data.error);
    throw new Error(data.error || "Failed to load team");
  }
  return data.team || [];
}

export async function apiRemoveMember(memberId: string) {
  const headers = authHeaders();
  const res = await fetch(`${API_BASE}/remove-member`, {
    method: "POST",
    headers,
    body: JSON.stringify({ memberId }),
  });
  if (!res.ok) {
    const data = await res.json();
    console.error("Remove member error:", data.error);
  }
}

export async function apiUpdateMemberRole(memberId: string, role: string) {
  const headers = authHeaders();
  const res = await fetch(`${API_BASE}/update-member-role`, {
    method: "POST",
    headers,
    body: JSON.stringify({ memberId, role }),
  });
  if (!res.ok) {
    const data = await res.json();
    console.error("Update role error:", data.error);
  }
}