import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { from, to, profile } = await req.json();
    if (
      !Array.isArray(from) || from.length !== 2 ||
      !Array.isArray(to) || to.length !== 2 ||
      typeof from[0] !== 'number' || typeof from[1] !== 'number' ||
      typeof to[0] !== 'number' || typeof to[1] !== 'number'
    ) {
      return new Response(JSON.stringify({ error: 'Invalid coordinates' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const p = profile === 'driving-car' ? 'driving-car' : 'driving-hgv';
    const key = Deno.env.get('ORS_API_KEY');
    if (!key) {
      return new Response(JSON.stringify({ error: 'ORS not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const res = await fetch(
      `https://api.openrouteservice.org/v2/directions/${p}/geojson`,
      {
        method: 'POST',
        headers: {
          Authorization: key,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ coordinates: [from, to] }),
      },
    );
    const data = await res.json();
    return new Response(JSON.stringify(data), {
      status: res.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
