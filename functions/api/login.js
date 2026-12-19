import { sign, verifyAdminPassword } from "./_auth.js";
const COOKIE = "dmplay_admin";
export async function onRequestPost({ request, env }) {
  try {
    const { password } = await request.json();
    if (!env.ADMIN_SESSION_SECRET || !env.SITE_CONFIG) return Response.json({ error: "Admin secrets or KV binding are not configured." }, { status: 500 });
    if (!await verifyAdminPassword(password, env)) return Response.json({ error: "Incorrect password." }, { status: 401 });
    const expiry = String(Date.now() + 8 * 60 * 60 * 1000);
    const signature = await sign(env.ADMIN_SESSION_SECRET, expiry);
    return Response.json({ ok: true }, { headers: { "Set-Cookie": `${COOKIE}=${expiry}.${signature}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800` } });
  } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
}
