import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  FolderDown,
  FileText,
  FileCheck,
  Layers,
  Download,
  ExternalLink,
  MapPin,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnits } from "@/hooks/useUnits";
import { toast } from "sonner";

export const SHAREPOINT_ROOT_URL =
  "https://aquivocepode-my.sharepoint.com/:f:/r/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?d=w3e80475e007c4e5c92d3bcf2290d3011&csf=1&web=1&e=yE5VZ1";

/** Monta o link direto para a pasta da cidade no SharePoint (download=1 força o .zip) */
export const getSharepointCityDownloadUrl = (cidade: string) => {
  const cleanCity = cidade.trim();
  const encodedPath = encodeURIComponent(
    `/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos Unidades/${cleanCity}`
  );
  return `https://aquivocepode-my.sharepoint.com/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?id=${encodedPath}&csf=1&web=1&e=yE5VZ1&download=1`;
};

/** Link para navegar/visualizar a pasta no SharePoint */
export const getSharepointCityViewUrl = (cidade: string) => {
  const cleanCity = cidade.trim();
  const encodedPath = encodeURIComponent(
    `/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos Unidades/${cleanCity}`
  );
  return `https://aquivocepode-my.sharepoint.com/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?id=${encodedPath}&csf=1&web=1&e=yE5VZ1`;
};

const DocumentosCidadePage = () => {
  const { cidade: cidadeParam } = useParams<{ cidade: string }>();
  const navigate = useNavigate();
  const { data: units = [], isLoading } = useUnits();

  const cidade = cidadeParam ? decodeURIComponent(cidadeParam) : "";

  const unit = useMemo(
    () => units.find((u) => u.cidade.trim().toLowerCase() === cidade.toLowerCase()),
    [units, cidade]
  );

  /** Baixa a pasta da cidade direto do SharePoint como .zip (nova aba, pois o link é de outro domínio) */
  const handleDownloadPastaSharepoint = () => {
    const url = getSharepointCityDownloadUrl(cidade);
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      toast.error("O navegador bloqueou a aba de download. Permita pop-ups para este site.");
      return;
    }
    toast.success(`Download iniciado — Documentos de ${cidade}`);
  };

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

          <Button
            variant="outline"
            size="sm"
            asChild
            className="text-xs gap-1.5 hover:border-primary/50"
          >
            <a
              href={SHAREPOINT_ROOT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">Repositório Geral</span>
            </a>
          </Button>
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

            {/* Downloads do SharePoint por tipo */}
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-3">
                Documentos do SharePoint — por categoria
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    label: "Contrato de Locação & Aditivos",
                    desc: "Contrato vigente e histórico de aditivos",
                    icon: FileText,
                    iconClass: "bg-home-orange-soft text-home-orange-strong",
                  },
                  {
                    label: "Alvará & Licenças Municipais",
                    desc: "Alvará de funcionamento e demais licenças",
                    icon: FileCheck,
                    iconClass: "bg-home-green-soft text-home-green-strong",
                  },
                  {
                    label: "AVCB / Auto de Vistoria de Bombeiros",
                    desc: "Vistoria e laudo de incêndio vigente",
                    icon: FileCheck,
                    iconClass: "bg-home-orange-soft text-home-orange-strong",
                  },
                  {
                    label: "Planta Baixa & Mapa de Salas",
                    desc: "Layout e estrutura física da unidade",
                    icon: Layers,
                    iconClass: "bg-home-purple-soft text-home-purple-strong",
                  },
                ].map(({ label, desc, icon: Icon, iconClass }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={handleDownloadPastaSharepoint}
                    className="group flex items-center justify-between p-4 rounded-xl border border-border bg-card hover:bg-muted/40 hover:border-primary/50 hover:shadow-xs transition-all text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          {label}
                        </p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-3" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default DocumentosCidadePage;

