import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID");
  if (!token || !chatId) return json({ error: "Telegram integration is not configured. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to Edge Function secrets." }, 503);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "Authentication required" }, 401);
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const { data: auth, error: authError } = await userClient.auth.getUser();
  if (authError || !auth.user) return json({ error: "Invalid session" }, 401);

  const admin = createClient(url, service);
  const { data: profile } = await admin.from("profiles").select("role,is_active").eq("id", auth.user.id).maybeSingle();
  if (!profile?.is_active || !["owner", "admin", "moderator"].includes(profile.role)) return json({ error: "Staff access required" }, 403);

  let body: { announcement_id?: string };
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }
  if (!body.announcement_id) return json({ error: "announcement_id is required" }, 400);
  const { data: announcement, error } = await admin.from("announcements").select("id,title,body,channel,is_published").eq("id", body.announcement_id).single();
  if (error || !announcement) return json({ error: "Announcement not found" }, 404);
  if (!["telegram", "both"].includes(announcement.channel)) return json({ error: "Announcement channel is not Telegram" }, 400);

  const text = `<b>${escapeHtml(announcement.title)}</b>\n\n${escapeHtml(announcement.body)}`;
  const sent = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true })
  });
  const result = await sent.json().catch(() => ({}));
  if (!sent.ok || !result.ok) return json({ error: "Telegram rejected the message", details: result.description ?? "Unknown Telegram API error" }, 502);
  await admin.from("announcements").update({ is_published: true, published_at: new Date().toISOString() }).eq("id", announcement.id);
  return json({ success: true, message_id: result.result?.message_id ?? null });
});

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}