import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FilterX } from "lucide-react";

interface Props {
  options: Record<string, string[]>;
  filters: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const filterLabels: Record<string, string> = {
  curso: "Curso",
  ies: "IES",
  grupo: "Grupo",
  turno: "Turno",
  semestre: "Semestre",
};

export const DashboardFilters = ({ options, filters, onChange }: Props) => {
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <div className="flex flex-wrap items-end gap-3">
      {Object.entries(filterLabels).map(([key, label]) => (
        <div key={key} className="min-w-[160px] flex-1 max-w-[220px]">
          <label className="text-xs font-medium text-muted-foreground mb-1 block">{label}</label>
          <Select value={filters[key] || ""} onValueChange={(v) => onChange(key, v === "__all__" ? "" : v)}>
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos</SelectItem>
              {(options[key] || []).map((o) => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => Object.keys(filters).forEach((k) => onChange(k, ""))}
          className="text-destructive h-9"
        >
          <FilterX className="h-4 w-4 mr-1" /> Limpar
        </Button>
      )}
    </div>
  );
};
