import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { csvData } = await req.json();
    
    // Parse CSV
    const lines = csvData.split('\n').filter((line: string) => line.trim());
    const units = [];
    
    // Skip header (line 0)
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(';');
      if (values.length >= 15) {
        units.push({
          codigo: values[0]?.trim() || '',
          cidade: values[1]?.trim() || '',
          estado: values[2]?.trim() || '',
          endereco: values[3]?.trim() || '',
          aluguel: values[4]?.trim() || '',
          coordenador_nome: values[5]?.trim() || '',
          coordenador_telefone: values[6]?.trim() || '',
          coordenador_email: values[7]?.trim() || '',
          gerente_nome: values[8]?.trim() || '',
          gerente_telefone: values[9]?.trim() || '',
          gerente_email: values[10]?.trim() || '',
          universidade: values[11]?.trim() || '',
          responsavel_calendario: values[12]?.trim() || '',
          responsavel_rh: values[13]?.trim() || '',
          responsavel_cap: values[14]?.trim() || '',
        });
      }
    }

    // Clear existing data and insert new
    await supabase.from('units').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    
    // Insert in batches
    const batchSize = 50;
    for (let i = 0; i < units.length; i += batchSize) {
      const batch = units.slice(i, i + batchSize);
      const { error } = await supabase.from('units').insert(batch);
      if (error) {
        console.error('Insert error:', error);
        throw error;
      }
    }

    return new Response(
      JSON.stringify({ success: true, count: units.length }),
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
