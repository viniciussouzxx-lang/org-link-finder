import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "@/hooks/useAdmin";
import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Construction, Loader2, Shield, Globe, UserCog, Plus, Trash2, Building2, BarChart3 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ImportSection } from "@/components/admin/ImportSection";
import { UnitEditor } from "@/components/admin/UnitEditor";

interface DomainRow { id: string; domain: string }
interface AdminRow { id: string; email: string }

const AdminPage = () => {
  const navigate = useNavigate();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const { enabled, message, isLoading: maintenanceLoading, refetch } = useMaintenanceMode();

  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [domains, setDomains] = useState<DomainRow[]>([]);
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [newAdmin, setNewAdmin] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMaintenanceEnabled(enabled);
    setMaintenanceMessage(message);
  }, [enabled, message]);

  const loadLists = async () => {
    const [{ data: d }, { data: a }] = await Promise.all([
      supabase.from("allowed_domains").select("id, domain").order("domain"),
      supabase.from("admin_emails").select("id, email").order("email"),
    ]);
    setDomains((d as DomainRow[]) ?? []);
    setAdmins((a as AdminRow[]) ?? []);
  };

  useEffect(() => {
    if (isAdmin) loadLists();
  }, [isAdmin]);

  if (adminLoading || maintenanceLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <Shield className="h-12 w-12 text-destructive mx-auto" />
          <h1 className="text-xl font-bold">Acesso Negado</h1>
          <p className="text-muted-foreground">Você não tem permissão de administrador.</p>
          <Button variant="outline" onClick={() => navigate("/")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
          </Button>
        </div>
      </div>
    );
  }

  const handleSaveMaintenance = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("avp_auth_token");
      const { error } = await supabase.functions.invoke("toggle-maintenance", {
        body: { enabled: maintenanceEnabled, message: maintenanceMessage },
        headers: { Authorization: `Bearer ${token}` },
      });
      if (error) throw error;
      await refetch();
      toast({ title: "Configuração salva" });
    } catch {
      toast({ title: "Erro ao salvar", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const callManage = async (action: "add" | "remove", type: "domain" | "admin", value: string) => {
    setBusy(true);
    try {
      const token = localStorage.getItem("avp_auth_token");
      const { data, error } = await supabase.functions.invoke("manage-access", {
        body: { action, type, value },
        headers: { Authorization: `Bearer ${token}` },
      });
      if (error || (data as { error?: string })?.error) {
        throw new Error((data as { error?: string })?.error ?? "Erro");
      }
      await loadLists();
      toast({ title: action === "add" ? "Adicionado com sucesso" : "Removido com sucesso" });
      return true;
    } catch (e) {
      toast({
        title: "Erro",
        description: e instanceof Error ? e.message : "Não foi possível concluir",
        variant: "destructive",
      });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAddDomain = async () => {
    const v = newDomain.toLowerCase().trim().replace(/^@/, "");
    if (!v) return;
    const ok = await callManage("add", "domain", v);
    if (ok) setNewDomain("");
  };

  const handleAddAdmin = async () => {
    const v = newAdmin.toLowerCase().trim();
    if (!v) return;
    const ok = await callManage("add", "admin", v);
    if (ok) setNewAdmin("");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Shield className="h-5 w-5 text-primary" />
        <h1 className="font-semibold text-lg">Painel Administrativo</h1>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Maintenance */}
        <section className="rounded-lg border bg-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Construction className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-lg">Modo Manutenção</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Ativar manutenção</p>
              <p className="text-sm text-muted-foreground">Bloqueia o acesso de todos os usuários</p>
            </div>
            <Switch checked={maintenanceEnabled} onCheckedChange={setMaintenanceEnabled} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Mensagem exibida</label>
            <Textarea
              value={maintenanceMessage}
              onChange={(e) => setMaintenanceMessage(e.target.value)}
              placeholder="Sistema em manutenção..."
              rows={3}
            />
          </div>

          <Button onClick={handleSaveMaintenance} disabled={isSaving} className="w-full">
            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : "Salvar Configuração"}
          </Button>
        </section>

        {/* Import: Units */}
        <ImportSection
          title="Importar Pesquisa de Unidades"
          description="Substitui a base de unidades com os dados da planilha. Alterações detectadas geram notificações automaticamente."
          functionName="import-units"
          icon={<Building2 className="h-5 w-5 text-primary" />}
          expectedColumns="codigo; cidade; estado; endereco; aluguel; coordenador_nome; coordenador_telefone; coordenador_email; gerente_nome; gerente_telefone; gerente_email; universidade; responsavel_calendario; responsavel_rh; responsavel_cap"
        />

        {/* Edit individual units */}
        <UnitEditor />

        {/* Import: Dashboard */}
        <ImportSection
          title="Importar Dashboard Acadêmico"
          description="Atualiza os dados de matrículas usados no dashboard."
          functionName="import-dashboard"
          showAppendOption
          icon={<BarChart3 className="h-5 w-5 text-primary" />}
          expectedColumns="cidade; unidade; turno; ies; curso; semestre; modalidade; enturmado; confirmado; pendente"
        />

        {/* Allowed Domains */}
        <section className="rounded-lg border bg-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-lg">Domínios autorizados</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            E-mails de domínios listados aqui podem fazer login no sistema.
          </p>

          <div className="flex gap-2">
            <Input
              placeholder="exemplo.com.br"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddDomain()}
              disabled={busy}
            />
            <Button onClick={handleAddDomain} disabled={busy || !newDomain.trim()}>
              <Plus className="h-4 w-4 mr-1" /> Adicionar
            </Button>
          </div>

          <ul className="divide-y rounded-md border">
            {domains.length === 0 && (
              <li className="p-3 text-sm text-muted-foreground text-center">Nenhum domínio cadastrado</li>
            )}
            {domains.map((d) => (
              <li key={d.id} className="flex items-center justify-between p-3">
                <span className="font-mono text-sm">@{d.domain}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => callManage("remove", "domain", d.domain)}
                  disabled={busy}
                  aria-label="Remover domínio"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        </section>

        {/* Admin emails */}
        <section className="rounded-lg border bg-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <UserCog className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-lg">Administradores</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Apenas estes e-mails podem acessar este painel administrativo.
          </p>

          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="usuario@dominio.com"
              value={newAdmin}
              onChange={(e) => setNewAdmin(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddAdmin()}
              disabled={busy}
            />
            <Button onClick={handleAddAdmin} disabled={busy || !newAdmin.trim()}>
              <Plus className="h-4 w-4 mr-1" /> Adicionar
            </Button>
          </div>

          <ul className="divide-y rounded-md border">
            {admins.length === 0 && (
              <li className="p-3 text-sm text-muted-foreground text-center">Nenhum administrador cadastrado</li>
            )}
            {admins.map((a) => (
              <li key={a.id} className="flex items-center justify-between p-3">
                <span className="text-sm">{a.email}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => callManage("remove", "admin", a.email)}
                  disabled={busy || admins.length <= 1}
                  aria-label="Remover administrador"
                  title={admins.length <= 1 ? "Não é possível remover o último administrador" : ""}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
};

export default AdminPage;
