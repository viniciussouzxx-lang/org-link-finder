import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  FolderDown,
  MapPin,
  Building2,
  LockKeyhole,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnits } from "@/hooks/useUnits";
import { CityDocuments } from "@/components/documentos/CityDocuments";

const DocumentosCidadePage = () => {
  const { cidade: cidadeParam } = useParams<{ cidade: string }>();
  const navigate = useNavigate();
  const { data: units = [], isLoading } = useUnits();

  const cidade = cidadeParam ? decodeURIComponent(cidadeParam) : "";

  const unit = useMemo(
    () => units.find((u) => u.cidade.trim().toLowerCase() === cidade.toLowerCase()),
    [units, cidade]
  );

  return (
    <div className="min-h-screen bg-home-surface text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40 shadow-2xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/documentos")}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Documentos</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-home-blue-soft text-avp-blue">
                <FolderDown className="h-4 w-4" />
              </div>
              <h1 className="text-[15px] font-semibold text-foreground truncate max-w-[200px] sm:max-w-none">
                {cidade || "Documentos"}
              </h1>
            </div>
          </div>

          <Badge variant="outline" className="text-xs gap-1.5 px-2.5 py-1.5">
            <LockKeyhole className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">Documentos privados</span>
          </Badge>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 space-y-6">
        {/* Painel da Unidade */}
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          </div>
        ) : !unit ? (
          <div className="py-20 text-center flex flex-col items-center">
            <Building2 className="h-14 w-14 text-muted-foreground/40 mb-3" />
            <h2 className="text-base font-semibold text-foreground">
              Cidade não encontrada
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Não encontramos a unidade "{cidade}" na base de dados.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => navigate("/documentos")}
            >
              Voltar para Documentos
            </Button>
          </div>
        ) : (
          <>
            {/* Card de identificação da unidade */}
            <div className="flex items-center gap-4 p-5 rounded-2xl border border-border bg-card shadow-2xs">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue shadow-2xs shrink-0">
                <MapPin className="h-7 w-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-foreground tracking-tight">
                    {unit.cidade}
                  </h2>
                  <Badge variant="secondary" className="text-xs font-bold">
                    {unit.estado}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {unit.codigo}
                  </Badge>
                </div>
                {unit.universidade && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {unit.universidade}
                  </p>
                )}
                {unit.endereco && (
                  <p className="text-xs text-muted-foreground truncate">{unit.endereco}</p>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-3">
                Documentos da unidade — por categoria
              </p>
              <CityDocuments cidade={unit.cidade} unitId={unit.id} />
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default DocumentosCidadePage;

