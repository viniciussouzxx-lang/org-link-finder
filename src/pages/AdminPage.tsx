import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "@/hooks/useAdmin";
import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { supabase } from "@/integrations/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  ArrowLeft,
  Construction,
  Loader2,
  Shield,
  Globe,
  UserCog,
  Plus,
  Trash2,
  Building2,
  BarChart3,
  AlertTriangle,
  X,
  CheckCircle2,
  Mail,
  Search,
  ClipboardList,
  DoorOpen,
  Download,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ImportSection } from "@/components/admin/ImportSection";
import { DocumentsBulkImport } from "@/components/admin/DocumentsBulkImport";
import { UnitEditor } from "@/components/admin/UnitEditor";
import { GoogleDriveAdmin } from "@/components/admin/GoogleDriveAdmin";

interface DomainRow {
  id: string;
  domain: string;
}
interface AdminRow {
  id: string;
  email: string;
}
interface EmailRow {
  id: string;
  email: string;
}
interface LoginAttemptRow {
  id: string;
  email: string;
  reason: string;
  created_at: string;
}

type Tab = "manutencao" | "unidades" | "importacoes" | "acessos" | "auditoria";

const fetchRoomsRows = async (): Promise<(string | number)[][]> => {
  const [{ data: counts, error: e1 }, { data: usage, error: e2 }] = await Promise.all([
    supabase.from("room_counts").select("cidade, total_salas").order("cidade"),
    supabase.from("room_usage").select("cidade, turno, salas_usadas"),
  ]);
  if (e1 || e2) throw (e1 ?? e2);

  const usageByCity = new Map<string, { turno: string; salas_usadas: number }[]>();
  for (const u of usage ?? []) {
    const list = usageByCity.get(u.cidade) ?? [];
    list.push(u);
    usageByCity.set(u.cidade, list);
  }

  const rows: (string | number)[][] = [["cidade", "total_salas", "turno", "salas_usadas"]];
  for (const c of counts ?? []) {
    const cityRows = usageByCity.get(c.cidade) ?? [];
    if (cityRows.length === 0) {
      rows.push([c.cidade, c.total_salas, "", ""]);
    } else {
      for (const r of cityRows) {
        rows.push([c.cidade, c.total_salas, r.turno, r.salas_usadas]);
      }
    }
  }
  return rows;
};

const saveBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const downloadRoomsTemplate = async (format: "csv" | "xlsx") => {
  try {
    const rows = await fetchRoomsRows();

    if (format === "csv") {
      const lines = rows.map((r) => r.join(";"));
      saveBlob(new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" }), "modelo_salas.csv");
    } else {
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Salas");
      rows.forEach((r) => ws.addRow(r));
      ws.getRow(1).font = { bold: true };
      ws.getColumn(1).width = 25;
      ws.getColumn(2).width = 14;
      ws.getColumn(3).width = 15;
      ws.getColumn(4).width = 15;
      const buffer = await wb.xlsx.writeBuffer();
      saveBlob(
        new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
        "modelo_salas.xlsx"
      );
    }
  } catch (err) {
    toast({
      title: "Erro ao gerar modelo",
      description: err instanceof Error ? err.message : "Não foi possível gerar o modelo",
      variant: "destructive",
    });
  }
};

// Dialogo de confirmação simples inline
const ConfirmDialog = ({
  message,
  onConfirm,
  onCancel,
}: {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
    <div className="bg-card border rounded-xl shadow-xl p-6 max-w-sm w-full mx-4 space-y-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold text-sm">Confirmar remoção</p>
          <p className="text-sm text-muted-foreground mt-1">{message}</p>
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" size="sm" onClick={onCancel}>
          <X className="h-4 w-4 mr-1" /> Cancelar
        </Button>
        <Button variant="destructive" size="sm" onClick={onConfirm}>
          <Trash2 className="h-4 w-4 mr-1" /> Remover
        </Button>
      </div>
    </div>
  </div>
);

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "manutencao", label: "Manutenção", icon: <Construction className="h-4 w-4" /> },
  { id: "unidades", label: "Unidades", icon: <Building2 className="h-4 w-4" /> },
  { id: "importacoes", label: "Importações", icon: <BarChart3 className="h-4 w-4" /> },
  { id: "acessos", label: "Acessos", icon: <Shield className="h-4 w-4" /> },
  { id: "auditoria", label: "Auditoria", icon: <ClipboardList className="h-4 w-4" /> },
];

const AdminPage = () => {
  const navigate = useNavigate();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const { enabled, message, isLoading: maintenanceLoading, refetch } = useMaintenanceMode();

  const [activeTab, setActiveTab] = useState<Tab>("manutencao");
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [domains, setDomains] = useState<DomainRow[]>([]);
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [emails, setEmails] = useState<EmailRow[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [newAdmin, setNewAdmin] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [loginAttempts, setLoginAttempts] = useState<LoginAttemptRow[]>([]);
  const [auditFilter, setAuditFilter] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const [confirm, setConfirm] = useState<{ message: string; onConfirm: () => void } | null>(null);

  useEffect(() => {
    setMaintenanceEnabled(enabled);
    setMaintenanceMessage(message);
  }, [enabled, message]);

  const loadLists = async () => {
    try {
      const { fetchWithAuth } = await import("@/lib/authFetch");
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-data`;
      const res = await fetchWithAuth(url, { method: "POST", body: JSON.stringify({ resource: "lists" }) });
      const data = await res.json().catch(() => ({}));
      setDomains((data?.domains as DomainRow[]) ?? []);
      setAdmins((data?.admins as AdminRow[]) ?? []);
      setEmails((data?.emails as EmailRow[]) ?? []);
    } catch {
      // ignore
    }
  };

  const loadLoginAttempts = async () => {
    setAuditLoading(true);
    try {
      const { fetchWithAuth } = await import("@/lib/authFetch");
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-data`;
      const res = await fetchWithAuth(url, { method: "POST", body: JSON.stringify({ resource: "login_attempts" }) });
      const data = await res.json().catch(() => ({}));
      setLoginAttempts((data?.attempts as LoginAttemptRow[]) ?? []);
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) loadLists();
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin && activeTab === "auditoria") loadLoginAttempts();
  }, [isAdmin, activeTab]);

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
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/toggle-maintenance`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ enabled: maintenanceEnabled, message: maintenanceMessage }),
      });
      if (!res.ok) throw new Error("Erro ao salvar");
      await refetch();
      toast({ title: "Configuração salva" });
    } catch {
      toast({ title: "Erro ao salvar", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const callManage = async (action: "add" | "remove", type: "domain" | "admin" | "email", value: string) => {
    setBusy(true);
    try {
      const token = localStorage.getItem("avp_auth_token");
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/manage-access`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action, type, value }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) throw new Error(data?.error ?? "Erro");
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

  const askRemoveDomain = (d: DomainRow) => {
    setConfirm({
      message: `Remover o domínio @${d.domain}? E-mails deste domínio não poderão mais fazer login.`,
      onConfirm: async () => {
        setConfirm(null);
        await callManage("remove", "domain", d.domain);
      },
    });
  };

  const askRemoveAdmin = (a: AdminRow) => {
    setConfirm({
      message: `Remover ${a.email} dos administradores?`,
      onConfirm: async () => {
        setConfirm(null);
        await callManage("remove", "admin", a.email);
      },
    });
  };

  const handleAddEmail = async () => {
    const raw = newEmail.trim();
    if (!raw) return;
    // Suporta colar vários e-mails (separados por vírgula, ponto-e-vírgula, espaço ou quebra de linha)
    const list = Array.from(
      new Set(
        raw
          .split(/[\s,;]+/)
          .map((v) => v.toLowerCase().trim())
          .filter(Boolean),
      ),
    );
    if (list.length === 0) return;
    setBusy(true);
    let added = 0;
    let failed = 0;
    for (const v of list) {
      try {
        const token = localStorage.getItem("avp_auth_token");
        const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/manage-access`;
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: "add", type: "email", value: v }),
        });
        if (res.ok) added++;
        else failed++;
      } catch {
        failed++;
      }
    }
    await loadLists();
    setBusy(false);
    setNewEmail("");
    toast({
      title: `${added} adicionado(s)`,
      description: failed > 0 ? `${failed} ignorado(s) (já cadastrado ou inválido)` : undefined,
    });
  };

  const askRemoveEmail = (e: EmailRow) => {
    setConfirm({
      message: `Remover ${e.email} da lista de acesso? Este e-mail não poderá mais fazer login.`,
      onConfirm: async () => {
        setConfirm(null);
        await callManage("remove", "email", e.email);
      },
    });
  };

  const filteredEmails = emails.filter((e) =>
    emailFilter.trim() ? e.email.toLowerCase().includes(emailFilter.toLowerCase().trim()) : true,
  );

  return (
    <div className="min-h-screen bg-background">
      {confirm && (
        <ConfirmDialog message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />
      )}

      <header className="border-b bg-card px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Shield className="h-5 w-5 text-primary" />
        <h1 className="font-semibold text-lg">Painel Administrativo</h1>
        {/* Badge status manutenção no header */}
        {maintenanceEnabled && (
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20 rounded-full px-2.5 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-destructive animate-pulse" />
            Manutenção ativa
          </span>
        )}
        {!maintenanceEnabled && (
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium bg-green-500/10 text-green-600 border border-green-500/20 rounded-full px-2.5 py-0.5">
            <CheckCircle2 className="h-3 w-3" />
            Sistema online
          </span>
        )}
      </header>

      {/* Tabs */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 flex gap-1 overflow-x-auto justify-center">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-2xl mx-auto p-6 space-y-6">
        {/* ABA: Manutenção */}
        {activeTab === "manutencao" && (
          <section className="rounded-lg border bg-card p-6 space-y-6">
            <div className="flex items-center gap-3">
              <Construction className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-lg">Modo Manutenção</h2>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4 bg-muted/30">
              <div>
                <p className="font-medium">Ativar manutenção</p>
                <p className="text-sm text-muted-foreground">Bloqueia o acesso de todos os usuários</p>
              </div>
              <Switch checked={maintenanceEnabled} onCheckedChange={setMaintenanceEnabled} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Mensagem exibida aos usuários</label>
              <Textarea
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
                placeholder="Sistema em manutenção..."
                rows={3}
              />
              {maintenanceMessage && (
                <div className="rounded-md border border-dashed p-3 text-sm text-muted-foreground bg-muted/20">
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground block mb-1">
                    Prévia
                  </span>
                  {maintenanceMessage}
                </div>
              )}
            </div>

            <Button onClick={handleSaveMaintenance} disabled={isSaving} className="w-full">
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...
                </>
              ) : (
                "Salvar Configuração"
              )}
            </Button>
          </section>
        )}

        {/* ABA: Unidades */}
        {activeTab === "unidades" && <UnitEditor />}

        {/* ABA: Importações */}
        {activeTab === "importacoes" && (
          <div className="space-y-6">
            <DocumentsBulkImport />
            <ImportSection
              title="Importar Pesquisa de Unidades"
              description="Substitui a base de unidades com os dados da planilha. Alterações detectadas geram notificações automaticamente."
              functionName="import-units"
              icon={<Building2 className="h-5 w-5 text-primary" />}
              expectedColumns="codigo; cidade; estado; endereco; aluguel; coordenador_nome; coordenador_telefone; coordenador_email; gerente_nome; gerente_telefone; gerente_email; universidade; responsavel_calendario; responsavel_rh; responsavel_cap"
            />
            <ImportSection
              title="Importar Dashboard Acadêmico"
              description="Atualiza os dados de matrículas usados no dashboard."
              functionName="import-dashboard"
              showAppendOption
              icon={<BarChart3 className="h-5 w-5 text-primary" />}
              expectedColumns="cidade; unidade; turno; ies; curso; semestre; modalidade; enturmado; confirmado; pendente"
            />
            <ImportSection
              title="Importar Salas Utilizadas"
              description="Atualiza os cards de salas do dashboard (total de salas por cidade e salas usadas por turno)."
              functionName="import-rooms"
              showAppendOption
              icon={<DoorOpen className="h-5 w-5 text-primary" />}
              expectedColumns="cidade; total_salas; turno; salas_usadas"
              extraAction={
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={() => downloadRoomsTemplate("csv")}>
                    <Download className="mr-2 h-4 w-4" /> Modelo CSV
                  </Button>
                  <Button variant="outline" onClick={() => downloadRoomsTemplate("xlsx")}>
                    <Download className="mr-2 h-4 w-4" /> Modelo XLSX
                  </Button>
                </div>
              }
            />
            <GoogleDriveAdmin />
          </div>
        )}

        {/* ABA: Acessos */}
        {activeTab === "acessos" && (
          <div className="space-y-6">
            {/* Domínios */}
            <section className="rounded-lg border bg-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-primary" />
                <h2 className="font-semibold text-lg">Domínios autorizados</h2>
                <span className="ml-auto text-xs font-medium bg-muted rounded-full px-2 py-0.5 text-muted-foreground">
                  {domains.length}
                </span>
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
                  <li key={d.id} className="flex items-center justify-between p-3 hover:bg-muted/30 transition-colors">
                    <span className="font-mono text-sm">@{d.domain}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => askRemoveDomain(d)}
                      disabled={busy}
                      aria-label="Remover domínio"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>

            {/* Admins */}
            <section className="rounded-lg border bg-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <UserCog className="h-5 w-5 text-primary" />
                <h2 className="font-semibold text-lg">Administradores</h2>
                <span className="ml-auto text-xs font-medium bg-muted rounded-full px-2 py-0.5 text-muted-foreground">
                  {admins.length}
                </span>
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
                  <li key={a.id} className="flex items-center justify-between p-3 hover:bg-muted/30 transition-colors">
                    <span className="text-sm">{a.email}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => askRemoveAdmin(a)}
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

            {/* Controle de Acesso (e-mails autorizados) */}
            <section className="rounded-lg border bg-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary" />
                <h2 className="font-semibold text-lg">Controle de Acesso</h2>
                <span className="ml-auto text-xs font-medium bg-muted rounded-full px-2 py-0.5 text-muted-foreground">
                  {emails.length}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Apenas e-mails desta lista podem fazer login no sistema. E-mails fora da lista verão a mensagem de
                "não autorizado" ao tentar entrar.
              </p>

              <div className="space-y-2">
                <Textarea
                  placeholder="usuario@dominio.com&#10;Cole vários e-mails (separados por vírgula, espaço ou linha)"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  rows={3}
                  disabled={busy}
                  className="font-mono text-sm"
                />
                <Button onClick={handleAddEmail} disabled={busy || !newEmail.trim()} className="w-full">
                  <Plus className="h-4 w-4 mr-1" /> Adicionar e-mail(s)
                </Button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar e-mail..."
                  value={emailFilter}
                  onChange={(e) => setEmailFilter(e.target.value)}
                  className="pl-9"
                />
              </div>

              <ul className="divide-y rounded-md border max-h-96 overflow-y-auto">
                {filteredEmails.length === 0 && (
                  <li className="p-3 text-sm text-muted-foreground text-center">
                    {emails.length === 0 ? "Nenhum e-mail cadastrado" : "Nenhum e-mail corresponde ao filtro"}
                  </li>
                )}
                {filteredEmails.map((e) => (
                  <li key={e.id} className="flex items-center justify-between p-3 hover:bg-muted/30 transition-colors">
                    <span className="text-sm">{e.email}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => askRemoveEmail(e)}
                      disabled={busy}
                      aria-label="Remover e-mail"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {/* ABA: Auditoria */}
        {activeTab === "auditoria" && (
          <section className="rounded-lg border bg-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <ClipboardList className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-lg">Tentativas de login negadas</h2>
              <span className="ml-auto text-xs font-medium bg-muted rounded-full px-2 py-0.5 text-muted-foreground">
                {loginAttempts.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Registro das últimas 500 tentativas de login que foram bloqueadas (domínio não autorizado, e-mail não
              autorizado, senha incorreta ou acesso bloqueado).
            </p>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por e-mail ou motivo..."
                  value={auditFilter}
                  onChange={(ev) => setAuditFilter(ev.target.value)}
                  className="pl-9"
                />
              </div>
              <Button variant="outline" onClick={loadLoginAttempts} disabled={auditLoading}>
                {auditLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Atualizar"}
              </Button>
            </div>

            <div className="rounded-md border max-h-[32rem] overflow-y-auto">
              {auditLoading ? (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                  Carregando...
                </div>
              ) : (
                (() => {
                  const filtered = loginAttempts.filter((a) => {
                    const f = auditFilter.toLowerCase().trim();
                    if (!f) return true;
                    return a.email.toLowerCase().includes(f) || a.reason.toLowerCase().includes(f);
                  });
                  if (filtered.length === 0) {
                    return (
                      <div className="p-6 text-center text-sm text-muted-foreground">
                        {loginAttempts.length === 0
                          ? "Nenhuma tentativa registrada"
                          : "Nenhum registro corresponde ao filtro"}
                      </div>
                    );
                  }
                  return (
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-muted/50 backdrop-blur">
                        <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          <th className="px-3 py-2">Data/Hora</th>
                          <th className="px-3 py-2">E-mail</th>
                          <th className="px-3 py-2">Motivo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {filtered.map((a) => (
                          <tr key={a.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-3 py-2 whitespace-nowrap text-muted-foreground tabular-nums">
                              {new Date(a.created_at).toLocaleString("pt-BR")}
                            </td>
                            <td className="px-3 py-2 font-mono text-xs">{a.email}</td>
                            <td className="px-3 py-2">
                              <span className="inline-flex items-center text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20 rounded-full px-2 py-0.5">
                                {a.reason}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  );
                })()
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default AdminPage;
