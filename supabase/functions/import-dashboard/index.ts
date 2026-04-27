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
    const firstLine = csvData.split('\n')[0] ?? '';
    const delimiter = firstLine.includes(';') ? ';' : firstLine.includes('|') ? '|' : ',';

    const lines = csvData.split('\n').filter((line: string) => line.trim());
    const rows: {
      cidade: string;
      unidade: string;
      turno: string;
      ies: string;
      curso: string;
      semestre: number;
      modalidade: string;
      enturmado: number;
      confirmado: number;
      pendente: number;
    }[] = [];

    const toInt = (v: string | undefined) => {
      const n = parseInt((v ?? '').trim().replace(/\./g, ''), 10);
      return isNaN(n) ? 0 : n;
    };

    for (let i = 1; i < lines.length; i++) {
      const v = lines[i].split(delimiter);
      if (v.length >= 10) {
        const cidade = v[0]?.trim() || '';
        const turno = v[2]?.trim() || '';
        if (!cidade || !turno) continue;
        rows.push({
          cidade,
          unidade: v[1]?.trim() || '',
          turno,
          ies: v[3]?.trim() || '',
          curso: v[4]?.trim() || '',
          semestre: toInt(v[5]) || 1,
          modalidade: v[6]?.trim() || '',
          enturmado: toInt(v[7]),
          confirmado: toInt(v[8]),
          pendente: toInt(v[9]),
        });
      }
    }

    if (!append) {
      await supabase.from('dashboard_data').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    }

    const batchSize = 200;
    let inserted = 0;
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const { error } = await supabase.from('dashboard_data').insert(batch);
      if (error) {
        console.error('Insert error at batch', i, error);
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
    console.error('Error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
