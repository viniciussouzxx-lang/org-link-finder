import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Loader2, Search, Save, X, History, AlertTriangle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { fetchWithAuth, clearAuthAndRedirect } from "@/lib/authFetch";

interface UnitRow {
  id: string;
  codigo: string;
  cidade: string;
  estado: string;
  endereco: string | null;
  aluguel: string | null;
  universidade: string | null;
  coordenador_nome: string | null;
  coordenador_telefone: string | null;
  coordenador_email: string | null;
  gerente_nome: string | null;
  gerente_telefone: string | null;
  gerente_email: string | null;
  responsavel_rh: string | null;
  responsavel_calendario: string | null;
  responsavel_cap: string | null;
  updated_at?: string | null;
}

interface ConflictField {
  campo: string;
  label: string;
  valor_servidor: string;
  valor_local: string;
}

const FIELDS: { key: keyof UnitRow; label: string }[] = [
  { key: "codigo", label: "Código" },
  { key: "cidade", label: "Cidade" },
  { key: "estado", label: "Estado (UF)" },
  { key: "endereco", label: "Endereço" },
  { key: "aluguel", label: "Aluguel" },
  { key: "universidade", label: "Universidade" },
  { key: "coordenador_nome", label: "Coordenador" },
  { key: "coordenador_telefone", label: "Telefone do Coordenador" },
  { key: "coordenador_email", label: "Email do Coordenador" },
  { key: "gerente_nome", label: "Gerente" },
  { key: "gerente_telefone", label: "Telefone do Gerente" },
  { key: "gerente_email", label: "Email do Gerente" },
  { key: "responsavel_rh", label: "Responsável RH" },
  { key: "responsavel_calendario", label: "Responsável Calendário" },
  { key: "responsavel_cap", label: "Responsável CAP" },
];

export const UnitEditor = () => {
  const [units, setUnits] = useState<UnitRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<UnitRow>>({});
  const [saving, setSaving] = useState(false);
  const [baseline, setBaseline] = useState<UnitRow | null>(null);
  const [conflicts, setConflicts] = useState<ConflictField[] | null>(null);
  const [serverUnit, setServerUnit] = useState<UnitRow | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [historyRows, setHistoryRows] = useState<
    Array<{
      id: string;
      campo: string;
      valor_antigo: string | null;
      valor_novo: string | null;
      alterado_por: string;
      created_at: string;
    }>
  >([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fieldLabel = (k: string) => FIELDS.find((f) => (f.key as string) === k)?.label ?? k;

  const openHistory = async (u: UnitRow) => {
    setHistoryId(u.id);
    setHistoryLoading(true);
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-data`;
      const res = await fetchWithAuth(url, {
        method: "POST",
        body: JSON.stringify({ resource: "unit_audit_log", unit_id: u.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast({ title: "Erro ao carregar histórico", variant: "destructive" });
      } else {
        setHistoryRows((data?.history ?? []) as typeof historyRows);
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  const closeHistory = () => {
    setHistoryId(null);
    setHistoryRows([]);
  };

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("units").select("*").order("cidade", { ascending: true }).limit(2000);
    if (error) {
      toast({ title: "Erro ao carregar unidades", variant: "destructive" });
    } else {
      setUnits((data ?? []) as UnitRow[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return units;
    return units.filter((u) =>
      [u.codigo, u.cidade, u.estado, u.universidade].some((v) => (v ?? "").toLowerCase().includes(q)),
    );
  }, [units, search]);

  const startEdit = (u: UnitRow) => {
    setEditingId(u.id);
    setForm({ ...u });
    setBaseline(u);
    setConflicts(null);
    setServerUnit(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({});
    setBaseline(null);
    setConflicts(null);
    setServerUnit(null);
  };

  // Mantém a versão do servidor e descarta minhas alterações conflitantes
  const keepServerVersion = () => {
    if (serverUnit) {
      setUnits((prev) => prev.map((u) => (u.id === serverUnit.id ? serverUnit : u)));
      setForm({ ...serverUnit });
      setBaseline(serverUnit);
    }
    setConflicts(null);
    toast({ title: "Versão do servidor carregada" });
  };

  // ✅ FIXED: usando fetch direto para garantir que o header Authorization
  // não seja sobrescrito pelo cliente Supabase
  const save = async (force = false) => {
    if (!editingId) return;
    setSaving(true);
    try {
      // Envia apenas os campos que EU alterei (merge no servidor),
      // assim edições simultâneas em campos diferentes não se sobrescrevem.
      const updates: Record<string, string> = {};
      for (const f of FIELDS) {
        const current = ((form[f.key] as string | null) ?? "").toString();
        const original = ((baseline?.[f.key] as string | null) ?? "").toString();
        if (force || current !== original) updates[f.key as string] = current;
      }

      if (Object.keys(updates).length === 0) {
        toast({ title: "Nenhuma alteração para salvar" });
        setSaving(false);
        return;
      }

      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/update-unit`;

      const res = await fetchWithAuth(url, {
        method: "POST",
        body: JSON.stringify({
          id: editingId,
          updates,
          expected_updated_at: baseline?.updated_at ?? null,
          force,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401 || res.status === 403) {
        toast({
          title: "Sessão expirada",
          description: "Faça login novamente para continuar editando.",
          variant: "destructive",
        });
        clearAuthAndRedirect();
        return;
      }

      if (res.status === 409) {
        setConflicts((data?.conflicts ?? []) as ConflictField[]);
        setServerUnit((data?.unit ?? null) as UnitRow | null);
        toast({
          title: "Conflito de edição",
          description: data?.message ?? "Outro usuário alterou esta unidade.",
          variant: "destructive",
        });
        return;
      }

      if (!res.ok || data?.error) {
        throw new Error(data?.error ?? "Erro ao salvar");
      }

      toast({ title: "Unidade atualizada" });
      await load();
      cancelEdit();
    } catch (e) {
      toast({
        title: "Erro ao salvar",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-lg border bg-card p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Pencil className="h-5 w-5 text-primary" />
        <h2 className="font-semibold text-lg">Editar Unidades Individualmente</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Edite qualquer campo de uma unidade. As alterações são salvas diretamente na nuvem.
      </p>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por código, cidade, estado ou universidade..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="max-h-[480px] overflow-y-auto rounded-md border divide-y">
          {filtered.length === 0 && (
            <div className="p-4 text-center text-sm text-muted-foreground">Nenhuma unidade encontrada</div>
          )}
          {filtered.map((u) => (
            <div key={u.id} className="p-3">
              {editingId === u.id ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {FIELDS.map((f) => (
                      <div key={f.key as string} className="space-y-1">
                        <Label className="text-xs">{f.label}</Label>
                        <Input
                          value={(form[f.key] as string | null) ?? ""}
                          onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                          disabled={saving}
                        />
                      </div>
                    ))}
                  </div>
                  {conflicts && conflicts.length > 0 && (
                    <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 space-y-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                        <AlertTriangle className="h-4 w-4" />
                        Outro usuário alterou esta unidade enquanto você editava
                      </div>
                      <ul className="space-y-2 text-xs">
                        {conflicts.map((c) => (
                          <li key={c.campo} className="space-y-0.5">
                            <div className="font-medium">{c.label}</div>
                            <div className="text-muted-foreground">
                              Servidor: <span className="text-foreground">{c.valor_servidor || "—"}</span>
                            </div>
                            <div className="text-muted-foreground">
                              Sua versão: <span className="text-foreground">{c.valor_local || "—"}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm" onClick={keepServerVersion} disabled={saving}>
                          Manter versão do servidor
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => save(true)} disabled={saving}>
                          Sobrescrever com a minha
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" size="sm" onClick={cancelEdit} disabled={saving}>
                      <X className="h-4 w-4 mr-1" /> Cancelar
                    </Button>
                    <Button size="sm" onClick={() => save(false)} disabled={saving}>
                      {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
                      Salvar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium truncate">
                      {u.codigo} — {u.cidade}/{u.estado}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{u.universidade || "—"}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => openHistory(u)}>
                      <History className="h-4 w-4 mr-1" /> Histórico
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => startEdit(u)}>
                      <Pencil className="h-4 w-4 mr-1" /> Editar
                    </Button>
                  </div>
                </div>
              )}

              {historyId === u.id && (
                <div className="mt-3 rounded-md border bg-muted/30 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium flex items-center gap-2">
                      <History className="h-4 w-4" /> Histórico de alterações
                    </div>
                    <Button variant="ghost" size="sm" onClick={closeHistory}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  {historyLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    </div>
                  ) : historyRows.length === 0 ? (
                    <div className="text-xs text-muted-foreground py-2">
                      Nenhuma alteração registrada para esta unidade.
                    </div>
                  ) : (
                    <ul className="divide-y text-xs max-h-72 overflow-y-auto">
                      {historyRows.map((h) => (
                        <li key={h.id} className="py-2 space-y-1">
                          <div className="flex justify-between gap-2 flex-wrap">
                            <span className="font-medium">{fieldLabel(h.campo)}</span>
                            <span className="text-muted-foreground">
                              {new Date(h.created_at).toLocaleString("pt-BR")} — {h.alterado_por}
                            </span>
                          </div>
                          <div className="text-muted-foreground">
                            <span className="line-through opacity-70">{h.valor_antigo || "—"}</span>
                            {" → "}
                            <span className="text-foreground">{h.valor_novo || "—"}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
