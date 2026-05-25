import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { email, error } = await verifyAdminToken(req.headers.get("Authorization"));
    if (error || !email) {
      return new Response(JSON.stringify({ error: error ?? "Não autorizado" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const body = await req.json().catch(() => ({}));
    const resource: string = body?.resource ?? "lists";
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (resource === "lists") {
      const [{ data: d }, { data: a }, { data: e }] = await Promise.all([
        admin.from("allowed_domains").select("id, domain").order("domain"),
        admin.from("admin_emails").select("id, email").order("email"),
        admin.from("allowed_emails").select("id, email").order("email"),
      ]);
      return new Response(JSON.stringify({ domains: d ?? [], admins: a ?? [], emails: e ?? [] }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (resource === "login_attempts") {
      const { data } = await admin
        .from("login_attempts_log")
        .select("id, email, reason, created_at")
        .order("created_at", { ascending: false })
        .limit(500);
      return new Response(JSON.stringify({ attempts: data ?? [] }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (resource === "feedbacks") {
      const { data } = await admin
        .from("feedbacks")
        .select("*")
        .order("created_at", { ascending: false });
      return new Response(JSON.stringify({ feedbacks: data ?? [] }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (resource === "unit_audit_log") {
      const unitId: string | undefined = body?.unit_id;
      if (!unitId) {
        return new Response(JSON.stringify({ error: "unit_id required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data } = await admin
        .from("unit_audit_log")
        .select("id, campo, valor_antigo, valor_novo, alterado_por, created_at")
        .eq("unit_id", unitId)
        .order("created_at", { ascending: false })
        .limit(200);
      return new Response(JSON.stringify({ history: data ?? [] }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "resource desconhecido" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
