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
    // Verify admin authentication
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

    const lines = csvData.split('\n').filter((line: string) => line.trim());
    const courses: { cidade: string; turno: string; curso_serie: string; nome_disciplina: string }[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split('|');
      if (values.length >= 4) {
        const cidade = values[0]?.trim() || '';
        const turno = values[1]?.trim() || '';
        const curso_serie = values[2]?.trim() || '';
        const nome_disciplina = values[3]?.trim() || '';
        if (cidade && turno && curso_serie && nome_disciplina) {
          courses.push({ cidade, turno, curso_serie, nome_disciplina });
        }
      }
    }

    if (!append) {
      await supabase.from('courses').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    }

    const batchSize = 200;
    let inserted = 0;
    for (let i = 0; i < courses.length; i += batchSize) {
      const batch = courses.slice(i, i + batchSize);
      const { error } = await supabase.from('courses').insert(batch);
      if (error) {
        console.error('Insert error at batch', i, error);
        throw error;
      }
      inserted += batch.length;
    }

    console.log(`Import courses by ${adminEmail}: ${inserted} records`);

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
