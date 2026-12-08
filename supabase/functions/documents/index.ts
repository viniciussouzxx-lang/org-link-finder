import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { verifyToken, verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const BUCKET = "documentos";
const CATEGORIAS = ["contrato", "alvara", "avcb", "clcb", "planta", "iptu", "cnpj", "mapa_risco", "outros"];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const slug = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const safeName = (s: string) => {
  const dot = s.lastIndexOf(".");
  const base = dot > 0 ? s.slice(0, dot) : s;
  const ext = dot > 0 ? s.slice(dot + 1) : "";
  return `${slug(base) || "arquivo"}${ext ? "." + slug(ext) : ""}`;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    const secret = Deno.env.get("AUTH_SIGNING_SECRET")!;
    const token = auth?.replace("Bearer ", "") ?? "";
    const email = token ? await verifyToken(token, secret) : null;
    if (!email) return json({ error: "Token inválido" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const body = await req.json().catch(() => ({}));
    const action = body?.action;
    const cidade = String(body?.cidade ?? "");
    const citySlug = slug(cidade);

    if (action === "list") {
      if (!citySlug) return json({ error: "Cidade inválida" }, 400);
      const result: Record<string, { name: string; path: string; size: number; updated_at: string }[]> = {};
      for (const cat of CATEGORIAS) {
        const { data } = await supabase.storage.from(BUCKET).list(`${citySlug}/${cat}`, {
          limit: 200, sortBy: { column: "name", order: "asc" },
        });
        result[cat] = (data ?? [])
          .filter((f) => f.id)
          .map((f) => ({
            name: f.name,
            path: `${citySlug}/${cat}/${f.name}`,
            size: Number(f.metadata?.size ?? 0),
            updated_at: f.updated_at ?? "",
          }));
      }
      return json({ files: result });
    }

    if (action === "download") {
      const path = String(body?.path ?? "");
      if (!path || path.includes("..")) return json({ error: "Arquivo inválido" }, 400);
      const name = path.split("/").pop()!;
      const { data, error } = await supabase.storage.from(BUCKET)
        .createSignedUrl(path, 120, { download: name });
      if (error) return json({ error: "Arquivo não encontrado" }, 404);
      return json({ url: data.signedUrl });
    }

    // Ações de escrita: somente administradores
    const { error: adminError } = await verifyAdminToken(auth);
    if (adminError) return json({ error: adminError }, 403);

    if (action === "upload-url") {
      const cat = String(body?.categoria ?? "");
      if (!citySlug || !CATEGORIAS.includes(cat)) return json({ error: "Dados inválidos" }, 400);
      const path = `${citySlug}/${cat}/${safeName(String(body?.filename ?? "arquivo"))}`;
      const { data, error } = await supabase.storage.from(BUCKET)
        .createSignedUploadUrl(path, { upsert: true });
      if (error) return json({ error: error.message }, 500);
      return json({ path, token: data.token });
    }

    if (action === "import-upload-url") {
      // Importação em massa: nunca sobrescreve. Mesmo nome + mesmo tamanho = duplicado.
      const cat = String(body?.categoria ?? "");
      const size = Number(body?.size ?? -1);
      if (!citySlug || !CATEGORIAS.includes(cat)) return json({ error: "Dados inválidos" }, 400);
      const folder = `${citySlug}/${cat}`;
      const { data: existing } = await supabase.storage.from(BUCKET).list(folder, { limit: 1000 });
      const files = (existing ?? []).filter((f) => f.id);
      const name = safeName(String(body?.filename ?? "arquivo"));
      if (files.some((f) => f.name === name && Number(f.metadata?.size ?? -2) === size)) {
        return json({ status: "duplicado", path: `${folder}/${name}` });
      }
      const dot = name.lastIndexOf(".");
      const base = dot > 0 ? name.slice(0, dot) : name;
      const ext = dot > 0 ? name.slice(dot) : "";
      let final = name;
      for (let i = 2; files.some((f) => f.name === final); i++) final = `${base}-${i}${ext}`;
      const path = `${folder}/${final}`;
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path, { upsert: false });
      if (error) return json({ error: error.message }, 500);
      return json({ status: final === name ? "novo" : "renomeado", path, token: data.token });
    }

    if (action === "verify") {
      // Confere se o arquivo foi realmente armazenado e retorna o tamanho gravado.
      const path = String(body?.path ?? "");
      if (!path || path.includes("..")) return json({ error: "Arquivo inválido" }, 400);
      const dir = path.slice(0, path.lastIndexOf("/"));
      const nm = path.slice(path.lastIndexOf("/") + 1);
      const { data } = await supabase.storage.from(BUCKET).list(dir, { search: nm, limit: 50 });
      const f = (data ?? []).find((x) => x.name === nm);
      return json({ exists: !!f, size: Number(f?.metadata?.size ?? 0) });
    }

    if (action === "delete") {
      const path = String(body?.path ?? "");
      if (!path || path.includes("..")) return json({ error: "Arquivo inválido" }, 400);
      const { error } = await supabase.storage.from(BUCKET).remove([path]);
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true });
    }

    return json({ error: "Ação inválida" }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Erro" }, 500);
  }
});
