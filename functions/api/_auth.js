const COOKIE = "dmplay_admin";
const enc = value => new TextEncoder().encode(value);

export async function sign(secret, payload) {
  const key = await crypto.subtle.importKey("raw", enc(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, enc(payload));
  return btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function authorized(request, env) {
  if (!env.ADMIN_SESSION_SECRET) return false;
  const raw = request.headers.get("Cookie") || "";
  const part = raw.split(";").map(v => v.trim()).find(v => v.startsWith(`${COOKIE}=`));
  if (!part) return false;
  const token = part.slice(COOKIE.length + 1);
  const dot = token.indexOf(".");
  if (dot < 1) return false;
  const exp = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expiry = Number(exp);
  if (!Number.isFinite(expiry) || expiry <= Date.now() || !signature) return false;
  return constantTimeEqual(await sign(env.ADMIN_SESSION_SECRET, exp), signature);
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const material = await crypto.subtle.importKey("raw", enc(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, material, 256);
  const toBase64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  return { salt: toBase64(salt), hash: toBase64(bits), iterations: 100000 };
}

export async function verifyPassword(password, record) {
  try {
    const fromBase64 = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
    const salt = fromBase64(record.salt);
    const expected = fromBase64(record.hash);
    const material = await crypto.subtle.importKey("raw", enc(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: Math.min(record.iterations || 100000, 100000), hash: "SHA-256" }, material, expected.length * 8);
    const actual = new Uint8Array(bits);
    if (actual.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
    return diff === 0;
  } catch { return false; }
}

export async function verifyAdminPassword(password, env) {
  if (!env.SITE_CONFIG || typeof password !== "string") return false;
  const stored = await env.SITE_CONFIG.get("admin-password-v1", "json");
  if (stored) return verifyPassword(password, stored);
  return typeof env.ADMIN_PASSWORD === "string" && constantTimeEqual(password, env.ADMIN_PASSWORD);
}

export function unauthorized() {
  return Response.json({ error: "Please log in again." }, { status: 401 });
}
