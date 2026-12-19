import { authorized, unauthorized } from "./_auth.js";
const KEY = "site-config";
export async function onRequestGet({ env }) {
  if (!env.SITE_CONFIG) return Response.json({ error: "SITE_CONFIG KV binding is missing." }, { status: 500 });
  const config = await env.SITE_CONFIG.get(KEY, "json");
  return Response.json({ config: config || {} }, { headers: { "Cache-Control": "no-store" } });
}
export async function onRequestPut({ request, env }) {
  if (!await authorized(request, env)) return unauthorized();
  if (!env.SITE_CONFIG) return Response.json({ error: "SITE_CONFIG KV binding is missing." }, { status: 500 });
  try {
    const body = await request.json();
    if (!body.config || typeof body.config !== "object" || Array.isArray(body.config)) return Response.json({ error: "Missing config." }, { status: 400 });
    const raw = JSON.stringify(body.config);
    if (raw.length > 90000) return Response.json({ error: "Settings are too large." }, { status: 413 });
    await env.SITE_CONFIG.put(KEY, raw);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Could not save settings." }, { status: 400 }); }
}
