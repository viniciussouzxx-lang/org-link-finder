import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify admin authentication (HMAC token issued by validate-access)
    const { email: adminEmail, error: authError } = await verifyAdminToken(req.headers.get("Authorization"));
    if (authError) {
      return new Response(
        JSON.stringify({ error: "Token inválido ou expirado" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body = await req.json();

    // Accept either { csvData: "..." } (legacy) or { units: [...] } / array
    let newUnits: Record<string, string>[] = [];

    if (Array.isArray(body)) {
      newUnits = body;
    } else if (Array.isArray(body?.units)) {
      newUnits = body.units;
    } else if (typeof body?.csvData === "string") {
      const lines = body.csvData.split("\n").filter((l: string) => l.trim());
      for (let i = 1; i < lines.length; i++) {
        const v = lines[i].split(";");
        if (v.length >= 15) {
          newUnits.push({
            codigo: v[0]?.trim() || "",
            cidade: v[1]?.trim() || "",
            estado: v[2]?.trim() || "",
            endereco: v[3]?.trim() || "",
            aluguel: v[4]?.trim() || "",
            coordenador_nome: v[5]?.trim() || "",
            coordenador_telefone: v[6]?.trim() || "",
            coordenador_email: v[7]?.trim() || "",
            gerente_nome: v[8]?.trim() || "",
            gerente_telefone: v[9]?.trim() || "",
            gerente_email: v[10]?.trim() || "",
            universidade: v[11]?.trim() || "",
            responsavel_calendario: v[12]?.trim() || "",
            responsavel_rh: v[13]?.trim() || "",
            responsavel_cap: v[14]?.trim() || "",
          });
        }
      }
    } else {
      return new Response(
        JSON.stringify({ error: "Formato de payload inválido. Envie 'csvData' ou um array 'units'." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Filter out rows without codigo (required for conflict resolution)
    newUnits = newUnits.filter((u) => u.codigo && u.codigo.trim() !== "");

    if (newUnits.length === 0) {
      return new Response(
        JSON.stringify({ error: "Nenhum registro válido encontrado." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Upsert by 'codigo' — updates existing rows, inserts new ones, deletes nothing.
    // The DB trigger log_unit_changes records field-level changes automatically on UPDATE.
    const batchSize = 100;
    let upsertedCount = 0;
    for (let i = 0; i < newUnits.length; i += batchSize) {
      const batch = newUnits.slice(i, i + batchSize);
      const { error } = await supabase
        .from("units")
        .upsert(batch, { onConflict: "codigo" });
      if (error) {
        console.error("Upsert error:", error);
        throw error;
      }
      upsertedCount += batch.length;
    }

    console.log(`Import units (upsert) by ${adminEmail}: ${upsertedCount} records`);

    return new Response(
      JSON.stringify({ success: true, count: upsertedCount }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
