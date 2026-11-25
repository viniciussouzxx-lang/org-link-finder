import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { verifyAdminToken } from "../_shared/auth.ts";

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");


// header aliases -> internal field
const FIELD_ALIASES: Record<string, string[]> = {
  cidade: ["cidade", "municipio"],
  total_salas: ["totalsalas", "salastotais", "salas"],
  turno: ["turno"],
  salas_usadas: ["salasusadas", "usadas", "salasutilizadas", "utilizadas"],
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

    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) throw new Error("Configuração do servidor indisponível.");
    const supabase = createClient(url, key);

    const { csvData, append } = await req.json();

    if (!csvData || typeof csvData !== "string") {
      return new Response(
        JSON.stringify({ error: "csvData é obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const firstLine = csvData.split("\n")[0] ?? "";
    const delimiter = firstLine.includes(";") ? ";" : firstLine.includes("|") ? "|" : ",";

    const lines = csvData.split("\n").filter((line: string) => line.trim());
    if (lines.length < 2) {
      return new Response(
        JSON.stringify({ error: "Planilha sem linhas de dados. Nada foi alterado." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const headers = lines[0].split(delimiter).map((h) => norm(h));
    const idx: Record<string, number> = {};
    for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
      const i = headers.findIndex((h) => aliases.includes(h));
      if (i !== -1) idx[field] = i;
    }

    // Fallback posicional: cidade; total_salas; turno; salas_usadas
    const positional = ["cidade", "total_salas", "turno", "salas_usadas"];
    if (idx.cidade === undefined || idx.turno === undefined) {
      positional.forEach((f, i) => { if (idx[f] === undefined) idx[f] = i; });
    }

    const toInt = (v: string | undefined) => {
      const n = parseInt((v ?? "").trim().replace(/\./g, ""), 10);
      return isNaN(n) ? 0 : n;
    };
    const get = (v: string[], field: string) => (idx[field] !== undefined ? (v[idx[field]] ?? "").trim() : "");

    const usage: { cidade: string; turno: string; salas_usadas: number }[] = [];
    const counts = new Map<string, number>();

    for (let i = 1; i < lines.length; i++) {
      const v = lines[i].split(delimiter);
      const cidade = get(v, "cidade");
      const turno = get(v, "turno");
      if (!cidade) continue;
      const totalSalas = toInt(get(v, "total_salas"));
      if (totalSalas > 0 && !counts.has(cidade)) counts.set(cidade, totalSalas);
      if (turno) usage.push({ cidade, turno, salas_usadas: toInt(get(v, "salas_usadas")) });
    }

    if (usage.length === 0 && counts.size === 0) {
      return new Response(
        JSON.stringify({
          error: `Nenhuma linha válida encontrada (colunas detectadas: ${headers.join(", ")}). Os dados atuais foram mantidos.`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!append) {
      const { error: usageError } = await supabase.from("room_usage").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (usageError) throw usageError;
      const { error: countsError } = await supabase.from("room_counts").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      if (countsError) throw countsError;
    }

    let inserted = 0;
    const batchSize = 200;
    for (let i = 0; i < usage.length; i += batchSize) {
      const batch = usage.slice(i, i + batchSize);
      const { error } = await supabase.from("room_usage").insert(batch);
      if (error) throw error;
      inserted += batch.length;
    }

    const cities = counts.size;
    const countRows = Array.from(counts, ([cidade, total_salas]) => ({
      cidade, total_salas, updated_at: new Date().toISOString(),
    }));
    for (let i = 0; i < countRows.length; i += batchSize) {
      const { error } = await supabase.from("room_counts")
        .upsert(countRows.slice(i, i + batchSize), { onConflict: "cidade" });
      if (error) throw error;
    }

    console.log(`Import rooms by ${adminEmail}: ${inserted} usage rows, ${cities} cities`);

    return new Response(
      JSON.stringify({ success: true, count: inserted, cities }),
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
