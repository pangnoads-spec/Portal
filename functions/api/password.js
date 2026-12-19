import { authorized, unauthorized, verifyAdminPassword, hashPassword } from "./_auth.js";
export async function onRequestPost({ request, env }) {
  if (!await authorized(request, env)) return unauthorized();
  if (!env.SITE_CONFIG) return Response.json({ error: "SITE_CONFIG KV binding is missing." }, { status: 500 });
  try {
    const { currentPassword, newPassword } = await request.json();
    if (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 128) return Response.json({ error: "New password must be 8–128 characters." }, { status: 400 });
    if (!await verifyAdminPassword(currentPassword, env)) return Response.json({ error: "Current password is incorrect." }, { status: 401 });
    await env.SITE_CONFIG.put("admin-password-v1", JSON.stringify(await hashPassword(newPassword)));
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Could not update password." }, { status: 400 }); }
}
