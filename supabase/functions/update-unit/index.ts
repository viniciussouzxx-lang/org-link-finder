import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_FIELDS = [
  "codigo", "cidade", "estado", "endereco", "aluguel", "universidade",
  "coordenador_nome", "coordenador_telefone", "coordenador_email",
  "gerente_nome", "gerente_telefone", "gerente_email",
  "responsavel_rh", "responsavel_calendario", "responsavel_cap",
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { email: adminEmail, error: authError } = await verifyAdminToken(req.headers.get("Authorization"));
    if (authError) {
      return new Response(JSON.stringify({ error: authError }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { id, updates } = body as { id?: string; updates?: Record<string, string> };
    if (!id || !updates || typeof updates !== "object") {
      return new Response(JSON.stringify({ error: "Parâmetros inválidos" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const clean: Record<string, string> = {};
    for (const k of ALLOWED_FIELDS) {
      if (k in updates) clean[k] = (updates[k] ?? "").toString();
    }
    if (Object.keys(clean).length === 0) {
      return new Response(JSON.stringify({ error: "Nenhum campo válido" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await supabase.from("units").update(clean).eq("id", id).select().maybeSingle();
    if (error) throw error;

    console.log(`Unit ${id} updated by ${adminEmail}`);
    return new Response(JSON.stringify({ success: true, unit: data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erro";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
