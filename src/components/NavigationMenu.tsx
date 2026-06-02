import { Menu, Search, Map, Download, Loader2, Shield, BarChart3 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/hooks/useAdmin";
import ExcelJS from "exceljs";

export const NavigationMenu = () => {
  const [open, setOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { isAdmin } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { title: "Pesquisa de Unidades", icon: Search, path: "/pesquisa" },
    { title: "Mapa do Brasil", icon: Map, path: "/mapa" },
    { title: "Dashboard", icon: BarChart3, path: "/dashboard" },
  ];

  const handleNavigate = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  const handleDownloadClick = async () => {
    setOpen(false);
    setIsDownloading(true);

    try {
      const { data, error: fetchError } = await supabase.from("units").select("*").order("cidade", { ascending: true });

      if (fetchError) throw fetchError;

      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Unidades");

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

      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Unidades_GrupoAVP_${new Date().toISOString().split("T")[0]}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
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
                location.pathname === item.path ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.title}</span>
            </button>
          ))}

          <button
            onClick={handleDownloadClick}
            disabled={isDownloading}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-left text-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {isDownloading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
            <span className="font-medium">{isDownloading ? "Baixando..." : "Download Excel"}</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => handleNavigate("/admin")}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                location.pathname === "/admin" ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Shield className="h-5 w-5" />
              <span className="font-medium">Administração</span>
            </button>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
};
