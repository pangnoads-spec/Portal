import { authorized } from "./_auth.js";
export async function onRequestGet({ request, env }) {
  return Response.json({ authenticated: await authorized(request, env) }, { headers: { "Cache-Control": "no-store" } });
}
