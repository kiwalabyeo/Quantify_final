import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use('*', logger(console.log));

app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "X-User-Token"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper to get authenticated user
async function getUser(c: any): Promise<{ id: string; email: string } | null> {
  const accessToken = c.req.header("X-User-Token");
  if (!accessToken) {
    console.log("getUser: No access token found in X-User-Token header");
    return null;
  }
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error) {
    console.log("getUser: auth.getUser error:", error.message);
    return null;
  }
  if (!data?.user?.id) {
    console.log("getUser: No user id in response");
    return null;
  }
  return { id: data.user.id, email: data.user.email ?? "" };
}

// Health check
app.get("/make-server-6a8b4c3d/health", (c) => {
  return c.json({ status: "ok" });
});

// ──── AUTH ────

app.post("/make-server-6a8b4c3d/signup", async (c) => {
  try {
    const { email, password, name, company } = await c.req.json();
    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || "", company: company || "" },
      // Automatically confirm since no email server configured
      email_confirm: true,
    });
    if (error) {
      console.log("Signup error:", error.message);
      return c.json({ error: `Signup failed: ${error.message}` }, 400);
    }

    // Initialize default data for the new user
    const userId = data.user.id;
    await kv.set(`user:${userId}:settings`, {
      companyName: company || "My Company",
      reportingYear: "2024",
      reportingPeriod: "Annual",
      sector: "Manufacturing",
      district: "Kampala",
      onboarded: false,
    });

    return c.json({ user: { id: userId, email: data.user.email, name } });
  } catch (err: any) {
    console.log("Signup error:", err.message);
    return c.json({ error: `Signup error: ${err.message}` }, 500);
  }
});

// ──── USER DATA ────

// Load all user data
app.get("/make-server-6a8b4c3d/user-data", async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  try {
    const [entries, settings, notifications] = await Promise.all([
      kv.get(`user:${user.id}:entries`),
      kv.get(`user:${user.id}:settings`),
      kv.get(`user:${user.id}:notifications`),
    ]);

    return c.json({
      entries: entries || null,
      settings: settings || null,
      notifications: notifications || null,
    });
  } catch (err: any) {
    console.log("Load user data error:", err.message);
    return c.json({ error: `Failed to load user data: ${err.message}` }, 500);
  }
});

// Save entries
app.post("/make-server-6a8b4c3d/entries", async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  try {
    const { entries } = await c.req.json();
    await kv.set(`user:${user.id}:entries`, entries);
    return c.json({ ok: true });
  } catch (err: any) {
    console.log("Save entries error:", err.message);
    return c.json({ error: `Failed to save entries: ${err.message}` }, 500);
  }
});

// Save settings
app.post("/make-server-6a8b4c3d/settings", async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  try {
    const settings = await c.req.json();
    await kv.set(`user:${user.id}:settings`, settings);
    return c.json({ ok: true });
  } catch (err: any) {
    console.log("Save settings error:", err.message);
    return c.json({ error: `Failed to save settings: ${err.message}` }, 500);
  }
});

// Save notifications
app.post("/make-server-6a8b4c3d/notifications", async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  try {
    const { notifications } = await c.req.json();
    await kv.set(`user:${user.id}:notifications`, notifications);
    return c.json({ ok: true });
  } catch (err: any) {
    console.log("Save notifications error:", err.message);
    return c.json({ error: `Failed to save notifications: ${err.message}` }, 500);
  }
});

// ──── TEAM ────

// Invite a team member (creates user account + stores invite in KV)
app.post("/make-server-6a8b4c3d/invite-member", async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  try {
    const { email, name, role } = await c.req.json();
    if (!email) return c.json({ error: "Email is required" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Try to invite the user via Supabase (sends email if SMTP is configured)
    const { data: inviteData, error: inviteError } = await supabase.auth.admin.inviteUserByEmail(email, {
      data: { name: name || "", invited_by: user.id, role: role || "Viewer" },
    });

    if (inviteError) {
      console.log("Invite error:", inviteError.message);
      // If invite fails (e.g. user exists), still track in KV
      if (!inviteError.message.includes("already been registered")) {
        return c.json({ error: `Invite failed: ${inviteError.message}`, emailSent: false }, 400);
      }
    }

    // Store invite in KV for the inviting user's team list
    const teamKey = `user:${user.id}:team`;
    const existingTeam: any[] = (await kv.get(teamKey) as any[]) || [];
    const newMember = {
      id: inviteData?.user?.id || Date.now().toString(),
      email,
      name: name || email.split("@")[0],
      role: role || "Viewer",
      status: "pending",
      invitedAt: new Date().toISOString(),
    };

    // Don't add duplicates
    if (!existingTeam.some((m: any) => m.email === email)) {
      existingTeam.push(newMember);
      await kv.set(teamKey, existingTeam);
    }

    const emailSent = !inviteError;
    return c.json({
      ok: true,
      member: newMember,
      emailSent,
      message: emailSent
        ? `Invitation email sent to ${email}`
        : `Team member added. Note: Email delivery requires SMTP configuration in your Supabase project settings.`,
    });
  } catch (err: any) {
    console.log("Invite member error:", err.message);
    return c.json({ error: `Invite error: ${err.message}` }, 500);
  }
});

// Load team members
app.get("/make-server-6a8b4c3d/team", async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  try {
    const teamKey = `user:${user.id}:team`;
    const team = await kv.get(teamKey);
    return c.json({ team: team || [] });
  } catch (err: any) {
    console.log("Load team error:", err.message);
    return c.json({ error: `Failed to load team: ${err.message}` }, 500);
  }
});

// Remove team member
app.post("/make-server-6a8b4c3d/remove-member", async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  try {
    const { memberId } = await c.req.json();
    const teamKey = `user:${user.id}:team`;
    const existingTeam: any[] = (await kv.get(teamKey) as any[]) || [];
    const updated = existingTeam.filter((m: any) => m.id !== memberId && m.email !== memberId);
    await kv.set(teamKey, updated);
    return c.json({ ok: true });
  } catch (err: any) {
    console.log("Remove member error:", err.message);
    return c.json({ error: `Remove member error: ${err.message}` }, 500);
  }
});

// Update team member role
app.post("/make-server-6a8b4c3d/update-member-role", async (c) => {
  const user = await getUser(c);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  try {
    const { memberId, role } = await c.req.json();
    const teamKey = `user:${user.id}:team`;
    const existingTeam: any[] = (await kv.get(teamKey) as any[]) || [];
    const updated = existingTeam.map((m: any) => (m.id === memberId || m.email === memberId) ? { ...m, role } : m);
    await kv.set(teamKey, updated);
    return c.json({ ok: true });
  } catch (err: any) {
    console.log("Update role error:", err.message);
    return c.json({ error: `Update role error: ${err.message}` }, 500);
  }
});

Deno.serve(app.fetch);