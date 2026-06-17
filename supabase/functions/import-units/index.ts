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
    const { email: adminEmail, error: authError } = await verifyAdminToken(req.headers.get("Authorization"));
    if (authError) {
      return new Response(JSON.stringify({ error: "Token inválido ou expirado" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const body = await req.json();

    let newUnits: Record<string, string>[] = [];

    if (Array.isArray(body)) {
      newUnits = body;
    } else if (Array.isArray(body?.units)) {
      newUnits = body.units;
    } else if (typeof body?.csvData === "string") {
      const lines = body.csvData.split("\n").filter((l: string) => l.trim());
      if (lines.length < 2) {
        return new Response(JSON.stringify({ error: "Planilha vazia." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const normalize = (s: string) =>
        s
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_+|_+$/g, "");

      // Map header aliases -> canonical DB column
      const aliasMap: Record<string, string> = {
        codigo: "codigo", code: "codigo",
        cidade: "cidade", city: "cidade",
        estado: "estado", uf: "estado",
        endereco: "endereco", address: "endereco",
        aluguel: "aluguel", rent: "aluguel",
        universidade: "universidade", uni: "universidade",
        coordenador_nome: "coordenador_nome", coordenador: "coordenador_nome",
        coordenador_telefone: "coordenador_telefone", telefone_coordenador: "coordenador_telefone", telefone_do_coordenador: "coordenador_telefone",
        coordenador_email: "coordenador_email", email_coordenador: "coordenador_email", email_do_coordenador: "coordenador_email",
        gerente_nome: "gerente_nome", gerente: "gerente_nome",
        gerente_telefone: "gerente_telefone", telefone_gerente: "gerente_telefone", telefone_do_gerente: "gerente_telefone",
        gerente_email: "gerente_email", email_gerente: "gerente_email", email_do_gerente: "gerente_email",
        responsavel_rh: "responsavel_rh", rh: "responsavel_rh", responsavel_de_rh: "responsavel_rh",
        responsavel_calendario: "responsavel_calendario", calendario: "responsavel_calendario", responsavel_do_calendario: "responsavel_calendario",
        responsavel_cap: "responsavel_cap", cap: "responsavel_cap", contas_a_pagar: "responsavel_cap", responsavel_contas_a_pagar: "responsavel_cap",
      };

      const headerCells = lines[0].split(";").map((h) => normalize(h));
      const headerToCol: (string | null)[] = headerCells.map((h) => aliasMap[h] ?? null);

      const knownCols = new Set(Object.values(aliasMap));
      if (!headerToCol.some((c) => c === "codigo")) {
        return new Response(
          JSON.stringify({
            error: "Cabeçalho inválido: coluna 'codigo' não encontrada na primeira linha da planilha.",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      for (let i = 1; i < lines.length; i++) {
        const v = lines[i].split(";");
        const row: Record<string, string> = {};
        for (const col of knownCols) row[col] = "";
        headerToCol.forEach((col, idx) => {
          if (col) row[col] = (v[idx] ?? "").trim();
        });
        newUnits.push(row);
      }

    } else {
      return new Response(
        JSON.stringify({ error: "Formato de payload inválido. Envie 'csvData' ou um array 'units'." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    newUnits = newUnits.filter((u) => u.codigo && u.codigo.trim() !== "");

    if (newUnits.length === 0) {
      return new Response(JSON.stringify({ error: "Nenhum registro válido encontrado." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const batchSize = 100;
    let upsertedCount = 0;
    for (let i = 0; i < newUnits.length; i += batchSize) {
      const batch = newUnits.slice(i, i + batchSize);
      const { error } = await supabase.from("units").upsert(batch, { onConflict: "codigo" });
      if (error) {
        console.error("Upsert error:", error);
        throw error;
      }
      upsertedCount += batch.length;
    }

    console.log(`Import units (upsert) by ${adminEmail}: ${upsertedCount} records`);

    return new Response(JSON.stringify({ success: true, count: upsertedCount }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
