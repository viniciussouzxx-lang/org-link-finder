import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const FIELD_LABELS: Record<string, string> = {
  coordenador_nome: "Coordenador",
  coordenador_telefone: "Telefone do Coordenador",
  coordenador_email: "Email do Coordenador",
  gerente_nome: "Gerente",
  gerente_telefone: "Telefone do Gerente",
  gerente_email: "Email do Gerente",
  endereco: "Endereço",
  aluguel: "Aluguel",
  universidade: "Universidade",
  responsavel_calendario: "Responsável Calendário",
  responsavel_rh: "Responsável RH",
  responsavel_cap: "Responsável CAP",
  estado: "Estado",
  codigo: "Código",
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

    const { csvData } = await req.json();

    if (!csvData || typeof csvData !== "string") {
      return new Response(
        JSON.stringify({ error: "csvData é obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const lines = csvData.split('\n').filter((line: string) => line.trim());
    const newUnits = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(';');
      if (values.length >= 15) {
        newUnits.push({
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

    const { data: existingUnits } = await supabase.from('units').select('*');
    
    const existingByCode = new Map<string, Record<string, string>>();
    if (existingUnits) {
      for (const unit of existingUnits) {
        existingByCode.set(unit.codigo, unit);
      }
    }

    const fieldsToCompare = [
      'coordenador_nome', 'coordenador_telefone', 'coordenador_email',
      'gerente_nome', 'gerente_telefone', 'gerente_email',
      'endereco', 'aluguel', 'universidade',
      'responsavel_calendario', 'responsavel_rh', 'responsavel_cap',
      'estado', 'codigo',
    ];

    const changes: { cidade: string; campo_alterado: string; valor_novo: string }[] = [];

    for (const newUnit of newUnits) {
      const existing = existingByCode.get(newUnit.codigo);
      if (existing) {
        for (const field of fieldsToCompare) {
          const oldVal = (existing[field] || '').trim();
          const newVal = (newUnit[field as keyof typeof newUnit] || '').trim();
          if (oldVal !== newVal && newVal !== '') {
            changes.push({
              cidade: newUnit.cidade,
              campo_alterado: FIELD_LABELS[field] || field,
              valor_novo: newVal,
            });
          }
        }
      }
    }

    if (changes.length > 0) {
      const batchSize = 50;
      for (let i = 0; i < changes.length; i += batchSize) {
        const batch = changes.slice(i, i + batchSize);
        await supabase.from('unit_changes').insert(batch);
      }
    }

    await supabase.from('units').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    
    const batchSize = 50;
    for (let i = 0; i < newUnits.length; i += batchSize) {
      const batch = newUnits.slice(i, i + batchSize);
      const { error } = await supabase.from('units').insert(batch);
      if (error) {
        console.error('Insert error:', error);
        throw error;
      }
    }

    console.log(`Import units by ${adminEmail}: ${newUnits.length} records, ${changes.length} changes`);

    return new Response(
      JSON.stringify({ success: true, count: newUnits.length, changesCount: changes.length }),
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
