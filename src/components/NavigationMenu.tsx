import { Menu, Search, Map, Download, Eye, EyeOff, Loader2 } from "lucide-react";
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
import * as XLSX from "xlsx";

const DOWNLOAD_PASSWORD = "@GrupoAVPUNG4891";

export const NavigationMenu = () => {
  const [open, setOpen] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      title: "Pesquisa de Unidades",
      icon: Search,
      path: "/",
    },
    {
      title: "Mapa do Brasil",
      icon: Map,
      path: "/mapa",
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

      // Transform data for Excel
      const excelData = data.map((unit) => ({
        Código: unit.codigo,
        Cidade: unit.cidade,
        Estado: unit.estado,
        Endereço: unit.endereco || "",
        Universidade: unit.universidade || "",
        Aluguel: unit.aluguel || "",
        "Coordenador - Nome": unit.coordenador_nome || "",
        "Coordenador - Telefone": unit.coordenador_telefone || "",
        "Coordenador - Email": unit.coordenador_email || "",
        "Gerente - Nome": unit.gerente_nome || "",
        "Gerente - Telefone": unit.gerente_telefone || "",
        "Gerente - Email": unit.gerente_email || "",
        "Responsável RH": unit.responsavel_rh || "",
        "Responsável Calendário": unit.responsavel_calendario || "",
        "Responsável CAP": unit.responsavel_cap || "",
      }));

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(excelData);

      // Set column widths
      ws["!cols"] = [
        { wch: 10 }, // Código
        { wch: 20 }, // Cidade
        { wch: 5 },  // Estado
        { wch: 40 }, // Endereço
        { wch: 30 }, // Universidade
        { wch: 15 }, // Aluguel
        { wch: 25 }, // Coordenador Nome
        { wch: 15 }, // Coordenador Telefone
        { wch: 30 }, // Coordenador Email
        { wch: 25 }, // Gerente Nome
        { wch: 15 }, // Gerente Telefone
        { wch: 30 }, // Gerente Email
        { wch: 20 }, // Responsável RH
        { wch: 20 }, // Responsável Calendário
        { wch: 20 }, // Responsável CAP
      ];

      XLSX.utils.book_append_sheet(wb, ws, "Unidades");

      // Download file
      XLSX.writeFile(wb, `Unidades_GrupoAVP_${new Date().toISOString().split("T")[0]}.xlsx`);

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
