import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

// header aliases -> internal field
const FIELD_ALIASES: Record<string, string[]> = {
  cidade: ["cidade", "municipio"],
  unidade: ["unidade", "polo"],
  turno: ["turno"],
  ies: ["ies", "instituicao", "universidade"],
  curso: ["curso"],
  semestre: ["semestre", "serie", "periodo"],
  modalidade: ["modalidade"],
  enturmado: ["enturmado", "enturmados", "total", "matriculados"],
  confirmado: ["confirmado", "confirmados"],
  pendente: ["pendente", "pendentes"],
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email: adminEmail, error: authError } = await verifyAdminToken(req.headers.get("Authorization"));
    if (authError) {
      return new Response(
        JSON.stringify({ error: authError }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { csvData, append } = await req.json();

    if (!csvData || typeof csvData !== "string") {
      return new Response(
        JSON.stringify({ error: "csvData é obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Auto-detect delimiter: prefer ';' then '|' then ','
    const firstLine = csvData.split("\n")[0] ?? "";
    const delimiter = firstLine.includes(";") ? ";" : firstLine.includes("|") ? "|" : ",";

    const lines = csvData.split("\n").filter((line: string) => line.trim());
    if (lines.length < 2) {
      return new Response(
        JSON.stringify({ error: "Planilha sem linhas de dados. Nada foi alterado." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Map headers by name (resilient to column reordering / extra columns)
    const headers = lines[0].split(delimiter).map((h) => norm(h));
    const idx: Record<string, number> = {};
    for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
      const i = headers.findIndex((h) => aliases.includes(h));
      if (i !== -1) idx[field] = i;
    }

    // Fallback to fixed positional order when headers are unrecognizable
    const positional = ["cidade", "unidade", "turno", "ies", "curso", "semestre", "modalidade", "enturmado", "confirmado", "pendente"];
    if (idx.cidade === undefined || idx.turno === undefined) {
      positional.forEach((f, i) => { if (idx[f] === undefined) idx[f] = i; });
    }

    const toInt = (v: string | undefined) => {
      const n = parseInt((v ?? "").trim().replace(/\./g, ""), 10);
      return isNaN(n) ? 0 : n;
    };
    const get = (v: string[], field: string) => (idx[field] !== undefined ? (v[idx[field]] ?? "").trim() : "");

    const rows: Record<string, string | number>[] = [];
    for (let i = 1; i < lines.length; i++) {
      const v = lines[i].split(delimiter);
      const cidade = get(v, "cidade");
      const turno = get(v, "turno");
      if (!cidade || !turno) continue;
      rows.push({
        cidade,
        unidade: get(v, "unidade"),
        turno,
        ies: get(v, "ies"),
        curso: get(v, "curso"),
        semestre: toInt(get(v, "semestre")) || 1,
        modalidade: get(v, "modalidade"),
        enturmado: toInt(get(v, "enturmado")),
        confirmado: toInt(get(v, "confirmado")),
        pendente: toInt(get(v, "pendente")),
      });
    }

    // Safety: never wipe existing data when the file produced no valid rows
    if (rows.length === 0) {
      return new Response(
        JSON.stringify({
          error: `Nenhuma linha válida encontrada (colunas detectadas: ${headers.join(", ")}). Os dados atuais foram mantidos.`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!append) {
      await supabase.from("dashboard_data").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    }

    const batchSize = 200;
    let inserted = 0;
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const { error } = await supabase.from("dashboard_data").insert(batch);
      if (error) {
        console.error("Insert error at batch", i, error);
        throw error;
      }
      inserted += batch.length;
    }

    console.log(`Import dashboard by ${adminEmail}: ${inserted} records`);

    return new Response(
      JSON.stringify({ success: true, count: inserted }),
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
