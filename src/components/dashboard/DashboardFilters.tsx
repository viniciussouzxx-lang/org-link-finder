import { Button } from "@/components/ui/button";
import { FilterX, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useState } from "react";

interface Props {
  options: Record<string, string[]>;
  filters: Record<string, string[]>;
  onChange: (key: string, values: string[]) => void;
}

const filterLabels: Record<string, string> = {
  curso: "Curso",
  modo: "Modo",
  grupo: "Grupo",
  turno: "Turno",
  serie: "Série",
  modalidade: "Modalidade",
  area: "Área",
};

const MultiSelect = ({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (vals: string[]) => void;
}) => {
  const [open, setOpen] = useState(false);

  const toggle = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((v) => v !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const displayText = selected.length === 0
    ? "Todos"
    : selected.length === 1
      ? selected[0]
      : `${selected.length} selecionados`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between h-9 font-normal text-sm">
          <span className="truncate">{displayText}</span>
          <ChevronDown className="ml-1 h-3.5 w-3.5 opacity-50 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="w-full px-3 py-1.5 text-left text-xs text-destructive hover:bg-muted border-b"
          >
            Limpar seleção
          </button>
        )}
        <div className="max-h-56 overflow-y-auto py-1">
          {options.map((o) => {
            const isSelected = selected.includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => toggle(o)}
                className={`w-full px-3 py-1.5 text-left text-sm transition-colors hover:bg-muted flex items-center gap-2 ${
                  isSelected ? "bg-accent/50 font-medium" : ""
                }`}
              >
                <span className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                  isSelected ? "bg-accent text-accent-foreground border-accent" : "border-input"
                }`}>
                  {isSelected && <span className="text-xs">✓</span>}
                </span>
                {o}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export const DashboardFilters = ({ options, filters, onChange }: Props) => {
  const hasFilters = Object.values(filters).some((v) => v.length > 0);

  return (
    <div className="flex flex-wrap items-end gap-3">
      {Object.entries(filterLabels).map(([key, label]) => (
        <div key={key} className="min-w-[160px] flex-1 max-w-[220px]">
          <label className="text-xs font-medium text-muted-foreground mb-1 block">{label}</label>
          <MultiSelect
            label={label}
            options={options[key] || []}
            selected={filters[key] || []}
            onChange={(vals) => onChange(key, vals)}
          />
        </div>
      ))}
      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => Object.keys(filters).forEach((k) => onChange(k, []))}
          className="text-destructive h-9"
        >
          <FilterX className="h-4 w-4 mr-1" /> Limpar
        </Button>
      )}
    </div>
  );
};
