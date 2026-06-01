import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyAdminToken } from "../_shared/auth.ts";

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
    const { error: authError } = await verifyAdminToken(req.headers.get("Authorization"));

    if (authError) {
      return new Response(JSON.stringify({ error: authError }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { action, type, value } = body as {
      action: "add" | "remove";
      type: "domain" | "admin" | "email";
      value: string;
    };

    if (!action || !type || !value || typeof value !== "string") {
      return new Response(JSON.stringify({ error: "Parâmetros inválidos" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cleaned = value.toLowerCase().trim();

    if (type === "domain") {
      if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(cleaned)) {
        return new Response(JSON.stringify({ error: "Domínio inválido" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else if (type === "admin" || type === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
        return new Response(JSON.stringify({ error: "E-mail inválido" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      return new Response(JSON.stringify({ error: "Tipo inválido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const table =
      type === "domain" ? "allowed_domains" : type === "admin" ? "admin_emails" : "allowed_emails";
    const column = type === "domain" ? "domain" : "email";

    if (action === "add") {
      const { data: existing } = await supabaseAdmin
        .from(table)
        .select(column)
        .eq(column, cleaned)
        .maybeSingle();

      if (existing) {
        return new Response(
          JSON.stringify({ success: true, alreadyExists: true, message: "Já cadastrado" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { error } = await supabaseAdmin.from(table).insert({ [column]: cleaned });
      if (error) {
        if (error.code === "23505") {
          return new Response(
            JSON.stringify({ success: true, alreadyExists: true, message: "Já cadastrado" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        throw error;
      }
    } else if (action === "remove") {
      const { error } = await supabaseAdmin.from(table).delete().eq(column, cleaned);
      if (error) throw error;
    } else {
      return new Response(JSON.stringify({ error: "Ação inválida" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in manage-access:", error);
    return new Response(JSON.stringify({ error: "Erro interno" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
