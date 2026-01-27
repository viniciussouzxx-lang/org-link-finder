import { Unit } from "@/hooks/useUnits";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Building2, 
  User, 
  Users, 
  Calendar, 
  FileText,
  Wallet
} from "lucide-react";

interface UnitCardProps {
  unit: Unit;
}

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const formatPhoneForWhatsApp = (phone: string): string => {
  return phone.replace(/\D/g, '');
};

export const UnitCard = ({ unit }: UnitCardProps) => {
  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-card-hover border-border/50 bg-card">
      {/* Header */}
      <CardHeader className="pb-3 gradient-primary">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold text-primary-foreground">
              {unit.cidade}
            </h3>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-primary-foreground/20 text-primary-foreground border-0">
                {unit.codigo}
              </Badge>
              <Badge variant="outline" className="bg-transparent text-primary-foreground/90 border-primary-foreground/30">
                {unit.estado}
              </Badge>
            </div>
          </div>
          <Building2 className="h-8 w-8 text-primary-foreground/70" />
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-5">
        {/* University & Contract */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="font-medium text-foreground">{unit.universidade}</span>
          </div>
          {unit.aluguel && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4 mt-0.5 text-muted-foreground/70" />
              <span>{unit.aluguel}</span>
            </div>
          )}
        </div>

        {/* Address */}
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground/70 shrink-0" />
          <span className="line-clamp-2">{unit.endereco}</span>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Coordinator Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">Coordenador</span>
          </div>
          <div className="pl-6 space-y-2">
            <p className="text-sm font-medium text-foreground">{unit.coordenador.nome}</p>
            <div className="flex flex-wrap items-center gap-2">
              <a 
                href={`tel:${unit.coordenador.telefone}`}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="h-3 w-3" />
                {unit.coordenador.telefone}
              </a>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2.5 bg-whatsapp/10 hover:bg-whatsapp/20 text-whatsapp"
                asChild
              >
                <a
                  href={`https://wa.me/55${formatPhoneForWhatsApp(unit.coordenador.telefone)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon />
                  <span className="ml-1 text-xs">WhatsApp</span>
                </a>
              </Button>
            </div>
            <a 
              href={`mailto:${unit.coordenador.email}`}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="h-3 w-3" />
              {unit.coordenador.email}
            </a>
          </div>
        </div>

        {/* Manager Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">Gerente</span>
          </div>
          <div className="pl-6 space-y-2">
            <p className="text-sm font-medium text-foreground">{unit.gerente.nome}</p>
            <div className="flex flex-wrap items-center gap-2">
              <a 
                href={`tel:${unit.gerente.telefone}`}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="h-3 w-3" />
                {unit.gerente.telefone}
              </a>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2.5 bg-whatsapp/10 hover:bg-whatsapp/20 text-whatsapp"
                asChild
              >
                <a
                  href={`https://wa.me/55${formatPhoneForWhatsApp(unit.gerente.telefone)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon />
                  <span className="ml-1 text-xs">WhatsApp</span>
                </a>
              </Button>
            </div>
            <a 
              href={`mailto:${unit.gerente.email}`}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="h-3 w-3" />
              {unit.gerente.email}
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Responsibilities */}
        <div className="grid grid-cols-1 gap-2">
          {unit.responsavelRH && (
            <div className="flex items-center gap-2 text-xs">
              <User className="h-3.5 w-3.5 text-muted-foreground/70" />
              <span className="text-muted-foreground">RH:</span>
              <span className="text-foreground font-medium">{unit.responsavelRH}</span>
            </div>
          )}
          {unit.responsavelCalendario && (
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
              <span className="text-muted-foreground">Calendário:</span>
              <span className="text-foreground font-medium">{unit.responsavelCalendario}</span>
            </div>
          )}
          {unit.responsavelCAP && (
            <div className="flex items-center gap-2 text-xs">
              <Wallet className="h-3.5 w-3.5 text-muted-foreground/70" />
              <span className="text-muted-foreground">Contas a Pagar:</span>
              <span className="text-foreground font-medium">{unit.responsavelCAP}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
