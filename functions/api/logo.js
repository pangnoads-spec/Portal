import { authorized, unauthorized } from "./_auth.js";
const KEY = "dmplay-logo";
const allowed = new Map([["image/png", "png"], ["image/jpeg", "jpg"], ["image/webp", "webp"], ["image/svg+xml", "svg"]]);
export async function onRequestPost({ request, env }) {
  if (!await authorized(request, env)) return unauthorized();
  if (!env.SITE_ASSETS) return Response.json({ error: "SITE_ASSETS R2 binding is missing." }, { status: 500 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") return Response.json({ error: "Choose an image file." }, { status: 400 });
    if (!allowed.has(file.type)) return Response.json({ error: "Use PNG, JPG, WebP or SVG." }, { status: 400 });
    if (file.size > 2 * 1024 * 1024) return Response.json({ error: "Maximum logo size is 2 MB." }, { status: 413 });
    await env.SITE_ASSETS.put(KEY, file.stream(), { httpMetadata: { contentType: file.type, cacheControl: "public, max-age=300" }, customMetadata: { extension: allowed.get(file.type) } });
    return Response.json({ ok: true, url: `/api/logo?v=${Date.now()}` });
  } catch { return Response.json({ error: "Logo upload failed. Check the R2 binding." }, { status: 500 }); }
}
export async function onRequestGet({ env }) {
  if (!env.SITE_ASSETS) return new Response("Logo storage unavailable", { status: 500 });
  const file = await env.SITE_ASSETS.get(KEY);
  if (!file) return new Response("Logo not found", { status: 404 });
  return new Response(file.body, { headers: { "Content-Type": file.httpMetadata?.contentType || "application/octet-stream", "Cache-Control": "public, max-age=300" } });
}
