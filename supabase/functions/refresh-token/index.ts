import { verifyToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function signToken(email: string, timestamp: number, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const payload = `${email}:${timestamp}`;
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  const sigHex = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return btoa(JSON.stringify({ email, timestamp, sig: sigHex }));
}

// Verify token allowing extended grace period (90 days) so users can renew
// even if their previous token just expired without forcing a full re-login.
async function verifyTokenGrace(token: string, secret: string): Promise<string | null> {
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
      ["verify"],
    );
    const payload = `${email}:${timestamp}`;
    const sigBytes = new Uint8Array(sig.match(/.{2}/g).map((h: string) => parseInt(h, 16)));
    const valid = await crypto.subtle.verify("HMAC", key, sigBytes, encoder.encode(payload));
    if (!valid) return null;

    const age = Date.now() - timestamp;
    // Allow refresh within 90 days even if standard 30d expired
    if (age > 90 * 24 * 60 * 60 * 1000) return null;

    return email;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const secret = Deno.env.get("AUTH_SIGNING_SECRET");
    if (!secret) {
      return new Response(JSON.stringify({ error: "Erro interno" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Token não fornecido" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const oldToken = auth.replace("Bearer ", "");

    // Try strict verify first; fall back to grace verify
    let email = await verifyToken(oldToken, secret);
    if (!email) email = await verifyTokenGrace(oldToken, secret);

    if (!email) {
      return new Response(JSON.stringify({ error: "Token inválido ou expirado" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const newToken = await signToken(email, Date.now(), secret);
    return new Response(JSON.stringify({ token: newToken, email }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
