import { Menu, Search, Map, Download, Shield, BarChart3, DoorOpen, FolderDown } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAdmin } from "@/hooks/useAdmin";
import { ExportUnitsDialog } from "@/components/ExportUnitsDialog";
import { ConferenciaSalasDialog } from "@/components/conferencia/ConferenciaSalasDialog";
import { DocumentosUnidadesDialog } from "@/components/DocumentosUnidadesDialog";
import { isAdminEmail } from "@/lib/admins";
import { useAuth } from "@/hooks/useAuth";

export const NavigationMenu = () => {
  const [open, setOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const { isAdmin } = useAdmin();
  const { email } = useAuth();
  const [conferenciaOpen, setConferenciaOpen] = useState(false);
  const [documentosOpen, setDocumentosOpen] = useState(false);
  const isEffectiveAdmin = isAdmin || isAdminEmail(email);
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

  const handleDownloadClick = () => {
    setOpen(false);
    setExportOpen(true);
  };

  return (
    <>
    <ExportUnitsDialog open={exportOpen} onOpenChange={setExportOpen} />
    <ConferenciaSalasDialog open={conferenciaOpen} onOpenChange={setConferenciaOpen} />
    <DocumentosUnidadesDialog open={documentosOpen} onOpenChange={setDocumentosOpen} />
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
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-left text-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Download className="h-5 w-5" />
            <span className="font-medium">Download Excel</span>
          </button>

          <button
            onClick={() => {
              setOpen(false);
              setDocumentosOpen(true);
            }}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-left text-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <FolderDown className="h-5 w-5" />
            <span className="font-medium">Documentos</span>
          </button>


          {isEffectiveAdmin && (
            <button
              onClick={() => {
                setOpen(false);
                setConferenciaOpen(true);
              }}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-left text-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <DoorOpen className="h-5 w-5 text-primary" />
              <span className="font-medium">Conferência de Salas</span>
            </button>
          )}

          {isEffectiveAdmin && (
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
    </>
  );
};

