import { useParams, useNavigate } from "react-router-dom";
import { useUnit } from "@/hooks/useUnits";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import {
  MapPin,
  Phone,
  Mail,
  User,
  Users,
  Calendar,
  Wallet,
  ArrowLeft,
  GraduationCap,
  Copy,
  Check,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useThemePrimary } from "@/hooks/useThemePrimary";

type CopyButtonProps = {
  value: string;
  label: string;
};

const CopyButton = ({ value, label }: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);

  const fallbackCopy = (text: string) => {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "0";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const success = async () => {
      setCopied(true);
      toast({ description: `${label} copiado!` });
      setTimeout(() => setCopied(false), 1500);
    };
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return success();
      }
    } catch {
      // fallback below
    }
    if (fallbackCopy(value)) return success();
    toast({ description: "Falha ao copiar", variant: "destructive" });
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copiar ${label.toLowerCase()}`}
      aria-label={`Copiar ${label.toLowerCase()}`}
      className="inline-flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </button>
  );
};

const WhatsAppIcon = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const formatPhoneForWhatsApp = (phone: string): string => {
  return phone.replace(/\D/g, "");
};

const UnitDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: unit, isLoading, error } = useUnit(id);
  const HEADER_BG = useThemePrimary();

  useEffect(() => {
    if (!unit) return;
    const key = "avp_recent_units";
    const entry = {
      id: unit.id,
      cidade: unit.cidade,
      estado: unit.estado,
      visitedAt: new Date().toISOString(),
    };

    try {
      const current = JSON.parse(localStorage.getItem(key) || "[]");
      const recent = Array.isArray(current) ? current : [];
      const next = [entry, ...recent.filter((item) => item?.id !== unit.id)].slice(0, 5);
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      localStorage.setItem(key, JSON.stringify([entry]));
    }
  }, [unit]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div style={{ backgroundColor: HEADER_BG }}>
          <div className="container mx-auto px-4 py-6">
            <Skeleton className="h-10 w-32 mb-4" />
            <Skeleton className="h-10 w-64 mb-2" />
            <Skeleton className="h-6 w-32" />
          </div>
        </div>
        <main className="container mx-auto px-4 py-10">
          <div className="max-w-4xl mx-auto space-y-8">
            <Skeleton className="h-24 w-full rounded-xl" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !unit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-medium text-foreground mb-4">
            Unidade não encontrada
          </h1>
          <Button onClick={() => navigate("/pesquisa")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para lista
          </Button>
        </div>
      </div>
    );
  }

  const fullAddress = `${unit.endereco}, ${unit.cidade} - ${unit.estado}`;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div style={{ backgroundColor: HEADER_BG }} className="text-white">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-5">
            <Button
              variant="ghost"
              onClick={() => navigate("/pesquisa")}
              className="text-white hover:bg-white/10 hover:text-white -ml-3"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar para lista
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/unidade/${encodeURIComponent(unit.cidade)}/cursos`)}
              className="bg-transparent border-white/40 text-white hover:bg-white/10 hover:text-white hover:border-white/60"
            >
              <GraduationCap className="h-4 w-4 mr-1.5" />
              Cursos
            </Button>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-medium text-white uppercase tracking-tight">
              {unit.cidade}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-white/15 text-white border-0 hover:bg-white/20 font-medium">
                {unit.codigo}
              </Badge>
              <Badge
                variant="outline"
                className="bg-transparent text-white/90 border-white/30 font-normal"
              >
                {unit.estado}
              </Badge>
              {unit.universidade && (
                <span className="text-sm text-white/85 font-normal ml-1">
                  {unit.universidade}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Address strip */}
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-card border-b border-border hover:bg-muted/40 transition-colors"
      >
        <div className="container mx-auto px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-sm text-muted-foreground font-normal truncate">
              {unit.endereco}
            </span>
          </div>
        </div>
      </a>

      {/* Content */}
      <main className="container mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto space-y-10">
          {/* Optional rent line */}
          {unit.aluguel && (
            <div className="text-sm text-muted-foreground font-normal">
              <span className="font-medium text-foreground">Aluguel: </span>
              {unit.aluguel}
            </div>
          )}

          {/* Contacts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Coordinator */}
            <div
              className="bg-card p-3 space-y-3"
              style={{ border: "0.5px solid hsl(var(--border))", borderRadius: "12px" }}
            >
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground font-normal">
                <User className="h-3.5 w-3.5" />
                <span>Coordenador</span>
              </div>
              <p className="text-base font-medium text-foreground">
                {unit.coordenador.nome}
              </p>
              <div className="space-y-2">
                {unit.coordenador.telefone && (
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`tel:${unit.coordenador.telefone}`}
                      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-normal"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {unit.coordenador.telefone}
                    </a>
                    <CopyButton value={unit.coordenador.telefone} label="Telefone" />
                    <a
                      href={`https://wa.me/55${formatPhoneForWhatsApp(unit.coordenador.telefone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-whatsapp/10 text-whatsapp hover:bg-whatsapp/15 transition-colors"
                    >
                      <WhatsAppIcon className="h-3 w-3" />
                      WhatsApp
                    </a>
                  </div>
                )}
                {unit.coordenador.email && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <a
                      href={`mailto:${unit.coordenador.email}`}
                      title={unit.coordenador.email}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-normal min-w-0 flex-1"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{unit.coordenador.email}</span>
                    </a>
                    <CopyButton value={unit.coordenador.email} label="Email" />
                  </div>
                )}
              </div>
            </div>

            {/* Manager */}
            <div
              className="bg-card p-3 space-y-3"
              style={{ border: "0.5px solid hsl(var(--border))", borderRadius: "12px" }}
            >
              <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground font-normal">
                <Users className="h-3.5 w-3.5" />
                <span>Gerente</span>
              </div>
              <p className="text-base font-medium text-foreground">
                {unit.gerente.nome}
              </p>
              <div className="space-y-2">
                {unit.gerente.telefone && (
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`tel:${unit.gerente.telefone}`}
                      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-normal"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {unit.gerente.telefone}
                    </a>
                    <CopyButton value={unit.gerente.telefone} label="Telefone" />
                    <a
                      href={`https://wa.me/55${formatPhoneForWhatsApp(unit.gerente.telefone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-whatsapp/10 text-whatsapp hover:bg-whatsapp/15 transition-colors"
                    >
                      <WhatsAppIcon className="h-3 w-3" />
                      WhatsApp
                    </a>
                  </div>
                )}
                {unit.gerente.email && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <a
                      href={`mailto:${unit.gerente.email}`}
                      title={unit.gerente.email}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-normal min-w-0 flex-1"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{unit.gerente.email}</span>
                    </a>
                    <CopyButton value={unit.gerente.email} label="Email" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Responsáveis */}
          {(unit.responsavelRH ||
            unit.responsavelCalendario ||
            unit.responsavelCAP) && (
            <section className="border-t border-border pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {unit.responsavelRH && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground font-normal">
                      <User className="h-3.5 w-3.5" />
                      <span>RH</span>
                    </div>
                    <p className="text-sm font-normal text-foreground">
                      {unit.responsavelRH}
                    </p>
                  </div>
                )}
                {unit.responsavelCalendario && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground font-normal">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Calendário</span>
                    </div>
                    <p className="text-sm font-normal text-foreground">
                      {unit.responsavelCalendario}
                    </p>
                  </div>
                )}
                {unit.responsavelCAP && (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground font-normal">
                      <Wallet className="h-3.5 w-3.5" />
                      <span>Contas a Pagar</span>
                    </div>
                    <p className="text-sm font-normal text-foreground">
                      {unit.responsavelCAP}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground font-normal">
            Grupo AVP - Sistema de Pesquisa de Unidades © 2026
          </p>
        </div>
      </footer>
    </div>
  );
};

export default UnitDetail;
