import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "@/hooks/useAdmin";
import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Construction, Loader2, Shield } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const AdminPage = () => {
  const navigate = useNavigate();
  const { email } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const { enabled, message, isLoading: maintenanceLoading, refetch } = useMaintenanceMode();

  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setMaintenanceEnabled(enabled);
    setMaintenanceMessage(message);
  }, [enabled, message]);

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

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("avp_auth_token");
      const { error } = await supabase.functions.invoke("toggle-maintenance", {
        body: {
          enabled: maintenanceEnabled,
          message: maintenanceMessage,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (error) throw error;

      await refetch();
      toast({
        title: "Configuração salva",
        description: maintenanceEnabled
          ? "Modo manutenção ativado."
          : "Modo manutenção desativado.",
      });
    } catch {
      toast({
        title: "Erro",
        description: "Não foi possível salvar. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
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

      <main className="max-w-lg mx-auto p-6 space-y-8">
        <div className="rounded-lg border bg-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Construction className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-lg">Modo Manutenção</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Ativar manutenção</p>
              <p className="text-sm text-muted-foreground">
                Bloqueia o acesso de todos os usuários
              </p>
            </div>
            <Switch
              checked={maintenanceEnabled}
              onCheckedChange={setMaintenanceEnabled}
            />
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

          <Button onClick={handleSave} disabled={isSaving} className="w-full">
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...
              </>
            ) : (
              "Salvar Configuração"
            )}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
