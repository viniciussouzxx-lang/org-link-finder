import { useParams, useNavigate } from "react-router-dom";
import { useUnit } from "@/hooks/useUnits";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MapPin,
  Phone,
  Mail,
  Building2,
  User,
  Users,
  Calendar,
  Wallet,
  ArrowLeft,
  GraduationCap,
} from "lucide-react";

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-accent">
          <div className="container mx-auto px-4 py-6">
            <Skeleton className="h-10 w-32 mb-4" />
            <Skeleton className="h-10 w-64 mb-2" />
            <Skeleton className="h-6 w-32" />
          </div>
        </div>
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <Skeleton className="h-32 w-full rounded-xl" />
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
          <h1 className="text-2xl font-bold text-foreground mb-4">
            Unidade não encontrada
          </h1>
          <Button onClick={() => navigate("/")} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para lista
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-accent text-accent-foreground">
        <div className="container mx-auto px-4 py-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 text-accent-foreground hover:bg-accent-foreground/20"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para lista
          </Button>

          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-accent-foreground uppercase">
                {unit.cidade}
              </h1>
              <div className="flex items-center gap-2">
                <Badge className="bg-primary text-primary-foreground border-0">
                  {unit.codigo}
                </Badge>
                <Badge
                  variant="outline"
                  className="bg-transparent text-accent-foreground/90 border-accent-foreground/30"
                >
                  {unit.estado}
                </Badge>
              </div>
            </div>
            <Building2 className="h-12 w-12 text-accent-foreground/70" />
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* University & Contract */}
          <div className="p-6 rounded-xl bg-card border border-border shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <Building2 className="h-6 w-6 text-accent" />
              <span className="text-xl font-semibold text-foreground">
                {unit.universidade}
              </span>
              <Button
                size="sm"
                onClick={() => navigate(`/unidade/${encodeURIComponent(unit.cidade)}/cursos`)}
                className="ml-auto"
              >
                <GraduationCap className="h-4 w-4 mr-1.5" />
                Cursos
              </Button>
            </div>
            {unit.aluguel && (
              <div className="flex items-start gap-3 text-muted-foreground">
                <Building2 className="h-5 w-5 mt-0.5 text-muted-foreground/70" />
                <span>{unit.aluguel}</span>
              </div>
            )}
          </div>

          {/* Address */}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(unit.endereco + ", " + unit.cidade + " - " + unit.estado)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 p-6 rounded-xl bg-primary border border-primary shadow-sm hover:shadow-md transition-shadow group"
          >
            <MapPin className="h-6 w-6 text-primary-foreground shrink-0 group-hover:scale-110 transition-transform" />
            <span className="text-lg text-primary-foreground font-medium">
              {unit.endereco}
            </span>
          </a>

          {/* Contacts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Coordinator Section */}
            <div className="p-6 rounded-xl border-2 border-primary bg-card shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-accent" />
                <span className="font-semibold text-foreground">Coordenador</span>
              </div>
              <div className="space-y-4">
                <p className="text-xl font-medium text-foreground">
                  {unit.coordenador.nome}
                </p>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`tel:${unit.coordenador.telefone}`}
                      className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors"
                    >
                      <Phone className="h-4 w-4" />
                      {unit.coordenador.telefone}
                    </a>
                    {unit.coordenador.telefone && (
                      <Button
                        size="sm"
                        className="h-8 px-3 bg-whatsapp hover:bg-whatsapp/90 text-white"
                        asChild
                      >
                        <a
                          href={`https://wa.me/55${formatPhoneForWhatsApp(unit.coordenador.telefone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <WhatsAppIcon />
                          <span className="ml-1.5">WhatsApp</span>
                        </a>
                      </Button>
                    )}
                  </div>
                  <a
                    href={`mailto:${unit.coordenador.email}`}
                    className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    {unit.coordenador.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Manager Section */}
            <div className="p-6 rounded-xl border-2 border-primary bg-card shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-accent" />
                <span className="font-semibold text-foreground">Gerente</span>
              </div>
              <div className="space-y-4">
                <p className="text-xl font-medium text-foreground">
                  {unit.gerente.nome}
                </p>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`tel:${unit.gerente.telefone}`}
                      className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors"
                    >
                      <Phone className="h-4 w-4" />
                      {unit.gerente.telefone}
                    </a>
                    {unit.gerente.telefone && (
                      <Button
                        size="sm"
                        className="h-8 px-3 bg-whatsapp hover:bg-whatsapp/90 text-white"
                        asChild
                      >
                        <a
                          href={`https://wa.me/55${formatPhoneForWhatsApp(unit.gerente.telefone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <WhatsAppIcon />
                          <span className="ml-1.5">WhatsApp</span>
                        </a>
                      </Button>
                    )}
                  </div>
                  <a
                    href={`mailto:${unit.gerente.email}`}
                    className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    {unit.gerente.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Responsibilities */}
          {(unit.responsavelRH ||
            unit.responsavelCalendario ||
            unit.responsavelCAP) && (
            <div className="p-6 rounded-xl bg-primary/10 border border-primary/30 space-y-4">
              <h4 className="font-semibold text-foreground text-lg">Responsáveis</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {unit.responsavelRH && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-4 w-4" />
                      <span>RH</span>
                    </div>
                    <p className="font-medium text-foreground pl-6">
                      {unit.responsavelRH}
                    </p>
                  </div>
                )}
                {unit.responsavelCalendario && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Calendário</span>
                    </div>
                    <p className="font-medium text-foreground pl-6">
                      {unit.responsavelCalendario}
                    </p>
                  </div>
                )}
                {unit.responsavelCAP && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Wallet className="h-4 w-4" />
                      <span>Contas a Pagar</span>
                    </div>
                    <p className="font-medium text-foreground pl-6">
                      {unit.responsavelCAP}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            Grupo AVP - Sistema de Pesquisa de Unidades © 2026
          </p>
        </div>
      </footer>
    </div>
  );
};

export default UnitDetail;
