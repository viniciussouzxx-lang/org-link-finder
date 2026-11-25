import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { verifyAdminToken } from "../_shared/auth.ts";
import { parseCidades, syncRoomCardsBatch } from "./batch.ts";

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

    let cidades;
    try {
      cidades = parseCidades(await req.json());
    } catch (error) {
      return new Response(
        JSON.stringify({ error: error instanceof Error ? error.message : "Dados inválidos." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) throw new Error("Configuração do servidor indisponível.");
    const supabase = createClient(url, key);
    // One transactional database call replaces hundreds of sequential HTTP requests.
    const data = await syncRoomCardsBatch(supabase, cidades);

    console.log(
      `Sync room cards by ${adminEmail}: ${cidades.length} cidades, ${cidades.reduce((n, c) => n + c.usage.length, 0)} turnos`,
    );

    return new Response(
      JSON.stringify(data),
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
