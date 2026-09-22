import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CidadeTotais {
  cidade: string;
  total_salas: number;
  usage: { turno: string; salas_usadas: number }[];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email: adminEmail, error: authError } = await verifyAdminToken(
      req.headers.get("Authorization"),
    );
    if (authError) {
      return new Response(JSON.stringify({ error: authError }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const body = await req.json();
    const cidades = (body?.cidades ?? []) as CidadeTotais[];

    if (!Array.isArray(cidades) || cidades.length === 0) {
      return new Response(
        JSON.stringify({ error: "Nenhuma cidade recebida. Nada foi alterado." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let cidadesAtualizadas = 0;
    let turnosAtualizados = 0;

    for (const item of cidades) {
      const cidade = (item.cidade ?? "").trim();
      if (!cidade) continue;

      const total = Number(item.total_salas) || 0;
      const { data: existing } = await supabase
        .from("room_counts")
        .select("id")
        .eq("cidade", cidade)
        .maybeSingle();

      if (existing) {
        await supabase
          .from("room_counts")
          .update({ total_salas: total, updated_at: new Date().toISOString() })
          .eq("id", existing.id);
      } else {
        await supabase.from("room_counts").insert({ cidade, total_salas: total });
      }

      // Substitui o uso por turno somente das cidades presentes na planilha
      await supabase.from("room_usage").delete().eq("cidade", cidade);

      const rows = (item.usage ?? [])
        .filter((u) => u?.turno)
        .map((u) => ({
          cidade,
          turno: String(u.turno).trim(),
          salas_usadas: Number(u.salas_usadas) || 0,
        }));

      if (rows.length > 0) {
        const { error } = await supabase.from("room_usage").insert(rows);
        if (error) throw error;
        turnosAtualizados += rows.length;
      }

      cidadesAtualizadas++;
    }

    console.log(
      `Sync room cards by ${adminEmail}: ${cidadesAtualizadas} cidades, ${turnosAtualizados} turnos`,
    );

    return new Response(
      JSON.stringify({ success: true, cidades: cidadesAtualizadas, turnos: turnosAtualizados }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
