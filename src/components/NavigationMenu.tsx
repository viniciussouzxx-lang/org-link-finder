import { Menu, Search, Map, Download, Eye, EyeOff, Loader2, Shield, BarChart3, Home } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/hooks/useAdmin";
import ExcelJS from "exceljs";

const DOWNLOAD_PASSWORD = "@GrupoAVPUNG4891";

export const NavigationMenu = () => {
  const [open, setOpen] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const { isAdmin } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      title: "Início",
      icon: Menu,
      path: "/",
    },
    {
      title: "Pesquisa de Unidades",
      icon: Search,
      path: "/pesquisa",
    },
    {
      title: "Mapa do Brasil",
      icon: Map,
      path: "/mapa",
    },
    {
      title: "Dashboard",
      icon: BarChart3,
      path: "/dashboard",
    },
  ];

  const handleNavigate = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  const handleDownloadClick = () => {
    setShowPasswordDialog(true);
    setPassword("");
    setError("");
    setOpen(false);
  };

  const handleDownloadConfirm = async () => {
    if (password !== DOWNLOAD_PASSWORD) {
      setError("Senha incorreta");
      return;
    }

    setIsDownloading(true);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("units")
        .select("*")
        .order("cidade", { ascending: true });

      if (fetchError) throw fetchError;

      // Create workbook and worksheet with ExcelJS
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Unidades");

      // Define columns
      ws.columns = [
        { header: "Código", key: "codigo", width: 10 },
        { header: "Cidade", key: "cidade", width: 20 },
        { header: "Estado", key: "estado", width: 5 },
        { header: "Endereço", key: "endereco", width: 40 },
        { header: "Universidade", key: "universidade", width: 30 },
        { header: "Aluguel", key: "aluguel", width: 15 },
        { header: "Coordenador - Nome", key: "coordenador_nome", width: 25 },
        { header: "Coordenador - Telefone", key: "coordenador_telefone", width: 15 },
        { header: "Coordenador - Email", key: "coordenador_email", width: 30 },
        { header: "Gerente - Nome", key: "gerente_nome", width: 25 },
        { header: "Gerente - Telefone", key: "gerente_telefone", width: 15 },
        { header: "Gerente - Email", key: "gerente_email", width: 30 },
        { header: "Responsável RH", key: "responsavel_rh", width: 20 },
        { header: "Responsável Calendário", key: "responsavel_calendario", width: 20 },
        { header: "Responsável CAP", key: "responsavel_cap", width: 20 },
      ];

      // Add rows
      data.forEach((unit) => {
        ws.addRow({
          codigo: unit.codigo,
          cidade: unit.cidade,
          estado: unit.estado,
          endereco: unit.endereco || "",
          universidade: unit.universidade || "",
          aluguel: unit.aluguel || "",
          coordenador_nome: unit.coordenador_nome || "",
          coordenador_telefone: unit.coordenador_telefone || "",
          coordenador_email: unit.coordenador_email || "",
          gerente_nome: unit.gerente_nome || "",
          gerente_telefone: unit.gerente_telefone || "",
          gerente_email: unit.gerente_email || "",
          responsavel_rh: unit.responsavel_rh || "",
          responsavel_calendario: unit.responsavel_calendario || "",
          responsavel_cap: unit.responsavel_cap || "",
        });
      });

      // Generate and download file
      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Unidades_GrupoAVP_${new Date().toISOString().split("T")[0]}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);

      setShowPasswordDialog(false);
      setPassword("");
    } catch (err) {
      console.error("Download error:", err);
      setError("Erro ao baixar. Tente novamente.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="text-foreground">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64">
          <SheetHeader>
            <SheetTitle className="text-left">Menu</SheetTitle>
          </SheetHeader>
          <nav className="mt-6 flex flex-col gap-2">
            {menuItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                  location.pathname === item.path
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.title}</span>
              </button>
            ))}
            
            {/* Download Excel Option */}
            <button
              onClick={handleDownloadClick}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors hover:bg-muted"
            >
              <Download className="h-5 w-5" />
              <span className="font-medium">Download Excel</span>
            </button>

            {/* Admin Option */}
            {isAdmin && (
              <button
                onClick={() => handleNavigate("/admin")}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                  location.pathname === "/admin"
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                <Shield className="h-5 w-5" />
                <span className="font-medium">Administração</span>
              </button>
            )}
          </nav>
        </SheetContent>
      </Sheet>

      {/* Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Download Protegido</DialogTitle>
            <DialogDescription>
              Digite a senha para baixar a planilha de unidades.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Senha de acesso"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleDownloadConfirm()}
                className="pr-10"
                disabled={isDownloading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isDownloading}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            
            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}
            
            <Button
              onClick={handleDownloadConfirm}
              className="w-full"
              disabled={!password || isDownloading}
            >
              {isDownloading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Baixando...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Baixar Excel
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
