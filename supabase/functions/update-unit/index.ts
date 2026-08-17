import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const FIELD_LABELS: Record<string, string> = {
  codigo: "Código",
  cidade: "Cidade",
  estado: "Estado (UF)",
  endereco: "Endereço",
  aluguel: "Aluguel",
  universidade: "Universidade",
  coordenador_nome: "Coordenador",
  coordenador_telefone: "Telefone do Coordenador",
  coordenador_email: "Email do Coordenador",
  gerente_nome: "Gerente",
  gerente_telefone: "Telefone do Gerente",
  gerente_email: "Email do Gerente",
  responsavel_rh: "Responsável RH",
  responsavel_calendario: "Responsável Calendário",
  responsavel_cap: "Responsável CAP",
};
const ALLOWED_FIELDS = Object.keys(FIELD_LABELS);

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
    const { id, updates, expected_updated_at, force } = body as {
      id?: string;
      updates?: Record<string, string>;
      expected_updated_at?: string | null;
      force?: boolean;
    };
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

    // Fetch current values for diff / conflict detection
    const { data: before } = await supabase.from("units").select("*").eq("id", id).maybeSingle();
    if (!before) {
      return new Response(JSON.stringify({ error: "Unidade não encontrada" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Optimistic locking: someone else saved this unit after the editor loaded it
    const currentStamp = before.updated_at ? new Date(before.updated_at).toISOString() : null;
    const expectedStamp = expected_updated_at ? new Date(expected_updated_at).toISOString() : null;

    if (!force && expectedStamp && currentStamp && expectedStamp !== currentStamp) {
      const conflicts = Object.keys(clean)
        .filter((k) => (before[k] ?? "").toString().trim() !== (clean[k] ?? "").toString().trim())
        .map((k) => ({
          campo: k,
          label: FIELD_LABELS[k] ?? k,
          valor_servidor: (before[k] ?? "").toString(),
          valor_local: (clean[k] ?? "").toString(),
        }));

      if (conflicts.length > 0) {
        return new Response(
          JSON.stringify({
            error: "conflict",
            message: "Esta unidade foi alterada por outro usuário enquanto você editava.",
            conflicts,
            unit: before,
            updated_at: currentStamp,
          }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    const { data, error } = await supabase.from("units").update(clean).eq("id", id).select().maybeSingle();
    if (error) throw error;

    // Build audit log entries for changed fields
    if (before) {
      const logs: Array<Record<string, string>> = [];
      for (const k of Object.keys(clean)) {
        const oldVal = (before[k] ?? "").toString().trim();
        const newVal = (clean[k] ?? "").toString().trim();
        if (oldVal !== newVal) {
          logs.push({
            unit_id: id,
            codigo: (data?.codigo ?? before.codigo ?? "").toString(),
            cidade: (data?.cidade ?? before.cidade ?? "").toString(),
            campo: FIELD_LABELS[k] ?? k,
            valor_antigo: oldVal,
            valor_novo: newVal,
            alterado_por: adminEmail ?? "desconhecido",
          });
        }
      }
      if (logs.length > 0) {
        const { error: logErr } = await supabase.from("unit_audit_log").insert(logs);
        if (logErr) console.error("Audit log insert failed:", logErr);
      }
    }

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
