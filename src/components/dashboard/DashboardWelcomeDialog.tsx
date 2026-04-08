import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BarChart3, Filter, GitCompareArrows } from "lucide-react";

const STORAGE_KEY = "dashboard-welcome-seen";

export const DashboardWelcomeDialog = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (!seen) {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <BarChart3 className="h-5 w-5 text-primary" />
            Bem-vindo ao Dashboard Acadêmico
          </DialogTitle>
          <DialogDescription className="sr-only">
            Informações sobre as funcionalidades do dashboard
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <p className="text-sm text-muted-foreground">
            Aqui você pode visualizar e analisar os dados acadêmicos de forma interativa. Confira as principais funcionalidades:
          </p>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2 mt-0.5">
                <Filter className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Filtros inteligentes</p>
                <p className="text-xs text-muted-foreground">
                  Filtre por Curso, IES, Grupo, Turno e Semestre. Os filtros são cascateados — ao selecionar uma opção, os demais se atualizam automaticamente.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2 mt-0.5">
                <GitCompareArrows className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Comparação entre cidades</p>
                <p className="text-xs text-muted-foreground">
                  Selecione duas cidades para comparar os dados lado a lado com gráficos e indicadores.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2 mt-0.5">
                <BarChart3 className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Gráficos por turno</p>
                <p className="text-xs text-muted-foreground">
                  Visualize a distribuição de enturmados por turno com destaque para os turnos com maior e menor quantidade.
                </p>
              </div>
            </div>
          </div>
        </div>

        <Button onClick={handleClose} className="w-full">
          Entendi, vamos começar!
        </Button>
      </DialogContent>
    </Dialog>
  );
};
