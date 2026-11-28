import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !anonKey || !serviceKey) return json({ error: "Server configuration is incomplete" }, 500);

  const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false, autoRefreshToken: false } });
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userResult, error: authError } = await userClient.auth.getUser();
  if (authError || !userResult.user) return json({ error: "Invalid session" }, 401);
  const { data: profile, error: profileError } = await admin.from("profiles").select("username, role, is_active").eq("id", userResult.user.id).maybeSingle();
  if (profileError || profile?.role !== "admin" || profile.is_active !== true) return json({ error: "Administrator access required" }, 403);

  let payload: Record<string, unknown>;
  try { payload = await req.json(); } catch { return json({ error: "Invalid request body" }, 400); }
  const action = payload.action;
  try {
    if (action === "list") {
      const { data: users, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (error) throw error;
      const { data: profiles, error: profilesError } = await admin.from("profiles").select("*").order("created_at", { ascending: false });
      if (profilesError) throw profilesError;
      return json({ accounts: (profiles ?? []).map((row) => ({ ...row, email: users.users.find((item) => item.id === row.id)?.email ?? "" })) });
    }
    if (action === "create") {
      const username = String(payload.username ?? "").trim().toLowerCase();
      const email = String(payload.email ?? "").trim().toLowerCase();
      const password = String(payload.password ?? "");
      if (!username || !email || password.length < 8) return json({ error: "Username, email, and an 8-character password are required" }, 400);
      if (username === "mrdevil" || email === "mrdevil@yulishop.cu") return json({ error: "This protected account cannot be recreated" }, 403);
      const role = payload.role === "admin" ? "admin" : "customer";
      const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { username, display_name: String(payload.display_name ?? username) } });
      if (error || !data.user) throw error ?? new Error("Could not create user");
      const { error: insertError } = await admin.from("profiles").insert({ id: data.user.id, username, display_name: String(payload.display_name ?? username), role, is_active: payload.is_active !== false });
      if (insertError) { await admin.auth.admin.deleteUser(data.user.id); throw insertError; }
      return json({ ok: true, id: data.user.id });
    }
    if (action === "update") {
      const id = String(payload.id ?? "");
      const { data: target, error: targetError } = await admin.from("profiles").select("username, role").eq("id", id).single();
      if (targetError) throw targetError;
      const { data: targetAuth, error: targetAuthError } = await admin.auth.admin.getUserById(id);
      if (targetAuthError) throw targetAuthError;
      if (target.username === "mrdevil" || targetAuth.user.email === "mrdevil@yulishop.cu") return json({ error: "The primary administrator account is protected" }, 403);
      const username = String(payload.username ?? target.username).trim().toLowerCase();
      const email = String(payload.email ?? targetAuth.user.email ?? "").trim().toLowerCase();
      const metadata = { ...targetAuth.user.user_metadata, username, display_name: String(payload.display_name ?? username) };
      const authUpdates: Record<string, unknown> = { email, email_confirm: true, user_metadata: metadata };
      if (typeof payload.password === "string" && payload.password.length > 0) {
        if (payload.password.length < 8) return json({ error: "Password must be at least 8 characters" }, 400);
        authUpdates.password = payload.password;
      }
      const { error: updateAuthError } = await admin.auth.admin.updateUserById(id, authUpdates);
      if (updateAuthError) throw updateAuthError;
      const { error: updateProfileError } = await admin.from("profiles").update({ username, display_name: String(payload.display_name ?? username), role: payload.role === "admin" ? "admin" : "customer", is_active: payload.is_active !== false, updated_at: new Date().toISOString() }).eq("id", id);
      if (updateProfileError) throw updateProfileError;
      return json({ ok: true });
    }
    if (action === "delete") {
      const id = String(payload.id ?? "");
      const { data: target, error: targetError } = await admin.from("profiles").select("username").eq("id", id).single();
      if (targetError) throw targetError;
      const { data: targetAuth, error: targetAuthError } = await admin.auth.admin.getUserById(id);
      if (targetAuthError) throw targetAuthError;
      if (target.username === "mrdevil" || targetAuth.user.email === "mrdevil@yulishop.cu") return json({ error: "The primary administrator account is protected" }, 403);
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) throw error;
      return json({ ok: true });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (error) { return json({ error: error instanceof Error ? error.message : "Account operation failed" }, 400); }
});
