import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, enabled, message } = await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Email obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Check if user is admin
    const { data: adminRecord } = await supabaseAdmin
      .from("admin_emails")
      .select("email")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle();

    if (!adminRecord) {
      return new Response(
        JSON.stringify({ error: "Acesso não autorizado" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update maintenance mode
    if (typeof enabled === "boolean") {
      await supabaseAdmin
        .from("app_settings")
        .update({ value: String(enabled), updated_at: new Date().toISOString() })
        .eq("key", "maintenance_mode");
    }

    // Update maintenance message if provided
    if (message && typeof message === "string") {
      await supabaseAdmin
        .from("app_settings")
        .update({ value: message, updated_at: new Date().toISOString() })
        .eq("key", "maintenance_message");
    }

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Erro interno" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
