import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export async function verifyToken(token: string, secret: string): Promise<string | null> {
  try {
    const decoded = JSON.parse(atob(token));
    const { email, timestamp, sig } = decoded;
    if (!email || !timestamp || !sig) return null;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const payload = `${email}:${timestamp}`;
    const sigBytes = new Uint8Array(sig.match(/.{2}/g).map((h: string) => parseInt(h, 16)));
    const valid = await crypto.subtle.verify("HMAC", key, sigBytes, encoder.encode(payload));
    if (!valid) return null;

    // Token expires after 30 days
    const age = Date.now() - timestamp;
    if (age > 30 * 24 * 60 * 60 * 1000) return null;

    return email;
  } catch {
    return null;
  }
}

export async function verifyAdminToken(authHeader: string | null): Promise<{ email: string | null; error: string | null }> {
  if (!authHeader?.startsWith("Bearer ")) {
    return { email: null, error: "Token não fornecido" };
  }

  const secret = Deno.env.get("AUTH_SIGNING_SECRET");
  if (!secret) {
    return { email: null, error: "Erro interno do servidor" };
  }

  const token = authHeader.replace("Bearer ", "");
  const email = await verifyToken(token, secret);
  if (!email) {
    return { email: null, error: "Token inválido ou expirado" };
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const { data: adminRecord } = await supabaseAdmin
    .from("admin_emails")
    .select("email")
    .eq("email", email.toLowerCase().trim())
    .maybeSingle();

  if (!adminRecord) {
    return { email, error: "Acesso não autorizado" };
  }

  return { email, error: null };
}
