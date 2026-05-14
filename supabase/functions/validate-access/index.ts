import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface AccessRequest {
  email: string;
  password: string;
}

async function signToken(email: string, timestamp: number, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const payload = `${email}:${timestamp}`;
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  const sigHex = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return btoa(JSON.stringify({ email, timestamp, sig: sigHex }));
}

export async function verifyToken(token: string, secret: string): Promise<string | null> {
  try {
    const decoded = JSON.parse(atob(token));
    const { email, timestamp, sig } = decoded;
    if (!email || !timestamp || !sig) return null;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
      "verify",
    ]);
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password }: AccessRequest = await req.json();

    if (!email || !password) {
      return new Response(JSON.stringify({ error: "Email e senha são obrigatórios" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const emailLower = email.toLowerCase().trim();
    const emailDomain = emailLower.split("@")[1] ?? "";

    const supabaseDomainCheck = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const logDenied = async (reason: string) => {
      try {
        await supabaseDomainCheck.from("login_attempts_log").insert({ email: emailLower, reason });
      } catch (e) {
        console.error("Failed to log denied attempt:", e);
      }
    };

    const { data: domainRecord } = await supabaseDomainCheck
      .from("allowed_domains")
      .select("domain")
      .eq("domain", emailDomain)
      .maybeSingle();

    if (!domainRecord) {
      await logDenied("Domínio não autorizado");
      return new Response(
        JSON.stringify({ error: "Domínio de e-mail não autorizado" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Verifica se o e-mail está na lista de e-mails autorizados (controle de acesso)
    const { data: emailRecord } = await supabaseDomainCheck
      .from("allowed_emails")
      .select("email")
      .eq("email", emailLower)
      .maybeSingle();

    if (!emailRecord) {
      await logDenied("E-mail não autorizado");
      return new Response(
        JSON.stringify({ error: "Este e-mail não tem autorização para acessar o sistema." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const ACCESS_PASSWORD = Deno.env.get("ACCESS_PASSWORD");
    if (!ACCESS_PASSWORD) {
      console.error("ACCESS_PASSWORD secret not configured");
      return new Response(JSON.stringify({ error: "Erro interno do servidor" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (password !== ACCESS_PASSWORD) {
      await logDenied("Senha incorreta");
      return new Response(JSON.stringify({ error: "Senha incorreta" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { data: accessRecord, error: selectError } = await supabaseAdmin
      .from("access_control")
      .select("*")
      .eq("email", emailLower)
      .maybeSingle();

    if (selectError) {
      console.error("Error checking access:", selectError);
      return new Response(JSON.stringify({ error: "Erro ao verificar acesso" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (accessRecord?.is_blocked) {
      await logDenied("Acesso bloqueado");
      return new Response(JSON.stringify({ error: "Acesso bloqueado. Entre em contato com o administrador." }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (accessRecord) {
      await supabaseAdmin
        .from("access_control")
        .update({
          last_access: new Date().toISOString(),
          access_count: accessRecord.access_count + 1,
        })
        .eq("email", emailLower);
    } else {
      await supabaseAdmin.from("access_control").insert({
        email: emailLower,
        last_access: new Date().toISOString(),
        access_count: 1,
      });
    }

    const AUTH_SIGNING_SECRET = Deno.env.get("AUTH_SIGNING_SECRET");
    if (!AUTH_SIGNING_SECRET) {
      console.error("AUTH_SIGNING_SECRET not configured");
      return new Response(JSON.stringify({ error: "Erro interno do servidor" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = await signToken(emailLower, Date.now(), AUTH_SIGNING_SECRET);

    return new Response(JSON.stringify({ success: true, token, email: emailLower }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in validate-access:", error);
    return new Response(JSON.stringify({ error: "Erro interno do servidor" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
