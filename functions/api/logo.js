import { authorized, unauthorized } from "./_auth.js";

const KEY = "dmplay-logo-v1";
const allowed = new Map([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
  ["image/svg+xml", "svg"],
]);

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function onRequestPost({ request, env }) {
  if (!(await authorized(request, env))) return unauthorized();
  if (!env.SITE_CONFIG) {
    return Response.json({ error: "SITE_CONFIG KV binding is missing." }, { status: 500 });
  }
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") {
      return Response.json({ error: "Choose an image file." }, { status: 400 });
    }
    if (!allowed.has(file.type)) {
      return Response.json({ error: "Use PNG, JPG, WebP or SVG." }, { status: 400 });
    }
    if (file.size > 2 * 1024 * 1024) {
      return Response.json({ error: "Maximum logo size is 2 MB." }, { status: 413 });
    }

    const buffer = await file.arrayBuffer();
    const payload = JSON.stringify({
      contentType: file.type,
      data: bytesToBase64(new Uint8Array(buffer)),
    });

    await env.SITE_CONFIG.put(KEY, payload);
    return Response.json({ ok: true, url: `/api/logo?v=${Date.now()}` });
  } catch {
    return Response.json({ error: "Logo upload failed. Check the KV binding." }, { status: 500 });
  }
}

export async function onRequestGet({ env }) {
  if (!env.SITE_CONFIG) {
    return new Response("Logo storage unavailable", { status: 500 });
  }
  const stored = await env.SITE_CONFIG.get(KEY, "json");
  if (!stored || !stored.data) {
    return new Response("Logo not found", { status: 404 });
  }
  return new Response(base64ToBytes(stored.data), {
    headers: {
      "Content-Type": stored.contentType || "application/octet-stream",
      "Cache-Control": "public, max-age=300",
    },
  });
}
