import { verifyAdminToken } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface UnitRow {
  codigo?: string;
  cidade?: string;
  estado?: string;
  endereco?: string;
  universidade?: string;
  aluguel?: string;
  coordenador_nome?: string;
  coordenador_telefone?: string;
  coordenador_email?: string;
  gerente_nome?: string;
  gerente_telefone?: string;
  gerente_email?: string;
  responsavel_rh?: string;
  responsavel_calendario?: string;
  responsavel_cap?: string;
}

interface Issue {
  rowIndex: number;
  codigo: string;
  cidade: string;
  field: string;
  value: string;
  severity: "error" | "warning";
  reason: string;
  suggestion?: string;
}

const BR_STATES = new Set([
  "AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO",
]);

function basicChecks(units: UnitRow[]): Issue[] {
  const issues: Issue[] = [];
  const emailRe = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  const phoneRe = /\d/;

  units.forEach((u, idx) => {
    const base = { rowIndex: idx + 2, codigo: u.codigo ?? "", cidade: u.cidade ?? "" };

    if (!u.codigo?.trim()) issues.push({ ...base, field: "codigo", value: "", severity: "error", reason: "Código obrigatório vazio" });
    if (!u.cidade?.trim()) issues.push({ ...base, field: "cidade", value: "", severity: "error", reason: "Cidade obrigatória vazia" });
    if (!u.estado?.trim()) {
      issues.push({ ...base, field: "estado", value: "", severity: "error", reason: "Estado obrigatório vazio" });
    } else if (!BR_STATES.has(u.estado.trim().toUpperCase())) {
      issues.push({ ...base, field: "estado", value: u.estado, severity: "error", reason: "UF inválida (deve ser sigla de 2 letras)", suggestion: u.estado.trim().toUpperCase().slice(0, 2) });
    }

    for (const f of ["coordenador_email", "gerente_email"] as const) {
      const v = u[f]?.trim();
      if (v && !emailRe.test(v)) issues.push({ ...base, field: f, value: v, severity: "error", reason: "E-mail com formato inválido" });
    }
    for (const f of ["coordenador_telefone", "gerente_telefone"] as const) {
      const v = u[f]?.trim();
      if (v && !phoneRe.test(v)) issues.push({ ...base, field: f, value: v, severity: "warning", reason: "Telefone sem dígitos numéricos" });
    }
  });

  const seen = new Map<string, number>();
  units.forEach((u, idx) => {
    const c = u.codigo?.trim();
    if (!c) return;
    if (seen.has(c)) {
      issues.push({ rowIndex: idx + 2, codigo: c, cidade: u.cidade ?? "", field: "codigo", value: c, severity: "error", reason: `Código duplicado (também na linha ${seen.get(c)! + 2})` });
    } else {
      seen.set(c, idx);
    }
  });

  return issues;
}

async function aiChecks(units: UnitRow[]): Promise<Issue[]> {
  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return [];

  const sample = units.slice(0, 80).map((u, i) => ({ row: i + 2, ...u }));

  const systemPrompt = `Você é um auditor de dados de unidades educacionais brasileiras. Analise registros e detecte inconsistências como:
- Cidade que não pertence ao estado informado
- E-mail com domínio suspeito (typo)
- Nome de coordenador/gerente em campo de telefone (ou vice-versa)
- Telefone com formato brasileiro inválido
- Endereço claramente truncado ou genérico ("a definir", "xxx")
- Universidade desconhecida ou com grafia incorreta
- Mesmo nome aparecendo em campos de pessoas diferentes que não deveriam coincidir

Retorne APENAS problemas reais. Não invente. Se tudo estiver OK, retorne array vazio.`;

  const tools = [{
    type: "function",
    function: {
      name: "report_issues",
      description: "Reporta inconsistências detectadas nos dados",
      parameters: {
        type: "object",
        properties: {
          issues: {
            type: "array",
            items: {
              type: "object",
              properties: {
                rowIndex: { type: "number" },
                codigo: { type: "string" },
                cidade: { type: "string" },
                field: { type: "string" },
                value: { type: "string" },
                severity: { type: "string", enum: ["error", "warning"] },
                reason: { type: "string" },
                suggestion: { type: "string" },
              },
              required: ["rowIndex", "field", "severity", "reason"],
              additionalProperties: false,
            },
          },
        },
        required: ["issues"],
        additionalProperties: false,
      },
    },
  }];

  const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Analise as seguintes unidades (JSON):\n${JSON.stringify(sample, null, 2)}` },
      ],
      tools,
      tool_choice: { type: "function", function: { name: "report_issues" } },
    }),
  });

  if (!resp.ok) {
    console.error("AI gateway error", resp.status, await resp.text());
    return [];
  }

  const data = await resp.json();
  const call = data.choices?.[0]?.message?.tool_calls?.[0];
  if (!call) return [];
  try {
    const parsed = JSON.parse(call.function.arguments);
    const list = parsed.issues ?? [];
    return list.map((i: Partial<Issue>) => ({
      rowIndex: i.rowIndex ?? 0,
      codigo: i.codigo ?? "",
      cidade: i.cidade ?? "",
      field: i.field ?? "",
      value: i.value ?? "",
      severity: i.severity === "error" ? "error" : "warning",
      reason: i.reason ?? "",
      suggestion: i.suggestion,
    })) as Issue[];
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { error: authError } = await verifyAdminToken(req.headers.get("Authorization"));
    if (authError) {
      return new Response(JSON.stringify({ error: "Token inválido ou expirado" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const units: UnitRow[] = Array.isArray(body) ? body : Array.isArray(body?.units) ? body.units : [];

    if (units.length === 0) {
      return new Response(JSON.stringify({ error: "Nenhuma unidade enviada" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const basic = basicChecks(units);
    let ai: Issue[] = [];
    try {
      ai = await aiChecks(units);
    } catch (e) {
      console.error("AI check failed:", e);
    }

    const all = [...basic, ...ai].sort((a, b) => a.rowIndex - b.rowIndex);
    const errorCount = all.filter((i) => i.severity === "error").length;
    const warningCount = all.filter((i) => i.severity === "warning").length;

    return new Response(JSON.stringify({
      total: units.length,
      analyzed: Math.min(units.length, 80),
      errorCount,
      warningCount,
      issues: all,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    console.error("validate-units-ai error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
