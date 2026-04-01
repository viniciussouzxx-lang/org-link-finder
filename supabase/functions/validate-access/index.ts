import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ACCESS_PASSWORD = "GrupoAVP2026";

interface AccessRequest {
  email: string;
  password: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password }: AccessRequest = await req.json();

    // Validate required fields
    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Email e senha são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate email domain
    const allowedDomains = ["grupoavp.com.br", "unigrande.com.br"];
    const emailLower = email.toLowerCase().trim();
    if (!allowedDomains.some(d => emailLower.endsWith(`@${d}`))) {
      return new Response(
        JSON.stringify({ error: "E-mail inválido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate password
    if (password !== ACCESS_PASSWORD) {
      return new Response(
        JSON.stringify({ error: "Senha incorreta" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client with service role
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Check if email is blocked
    const { data: accessRecord, error: selectError } = await supabaseAdmin
      .from("access_control")
      .select("*")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle();

    if (selectError) {
      console.error("Error checking access:", selectError);
      return new Response(
        JSON.stringify({ error: "Erro ao verificar acesso" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // If email exists and is blocked
    if (accessRecord?.is_blocked) {
      return new Response(
        JSON.stringify({ error: "Acesso bloqueado. Entre em contato com o administrador." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update or create access record
    const normalizedEmail = email.toLowerCase().trim();
    
    if (accessRecord) {
      // Update existing record
      await supabaseAdmin
        .from("access_control")
        .update({
          last_access: new Date().toISOString(),
          access_count: accessRecord.access_count + 1,
        })
        .eq("email", normalizedEmail);
    } else {
      // Create new record
      await supabaseAdmin
        .from("access_control")
        .insert({
          email: normalizedEmail,
          last_access: new Date().toISOString(),
          access_count: 1,
        });
    }

    // Generate a simple access token (timestamp + email hash)
    const token = btoa(`${normalizedEmail}:${Date.now()}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        token,
        email: normalizedEmail 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in validate-access:", error);
    return new Response(
      JSON.stringify({ error: "Erro interno do servidor" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
