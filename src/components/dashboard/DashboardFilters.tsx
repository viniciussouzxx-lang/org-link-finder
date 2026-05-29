import { useState } from "react";
import { ChevronDown, FilterX } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useThemePrimary } from "@/hooks/useThemePrimary";
import { useDashboardTheme } from "@/hooks/useDashboardTheme";


interface Props {
  options: Record<string, string[]>;
  filters: Record<string, string[]>;
  onChange: (key: string, values: string[]) => void;
}

const filterLabels: Record<string, string> = {
  curso: "Curso",
  serie: "Série",
  turno: "Turno",
  modalidade: "Modalidade",
};

const filterOrder = ["curso", "serie", "turno", "modalidade"];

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
  const primaryColor = useThemePrimary();

  const toggle = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((v) => v !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const displayText =
    selected.length === 0
      ? "Todos"
      : selected.length === 1
        ? selected[0]
        : `${selected.length} selecionados`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 36,
            padding: "0 12px",
            fontSize: 13,
            fontWeight: 500,
            background: "#fff",
            border: "0.5px solid #d1d5db",
            borderRadius: 12,
            color: selected.length > 0 ? "#111827" : "#9ca3af",
            cursor: "pointer",
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {displayText}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0" style={{ color: "#9ca3af" }} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="p-0" align="start" style={{ width: "var(--radix-popover-trigger-width)", borderRadius: 12 }}>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            style={{
              width: "100%",
              padding: "6px 12px",
              textAlign: "left",
              fontSize: 11,
              color: "#ef4444",
              borderBottom: "0.5px solid #e5e7eb",
              background: "transparent",
              border: "none",
              borderBottomStyle: "solid",
              borderBottomWidth: "0.5px",
              borderBottomColor: "#e5e7eb",
              cursor: "pointer",
            }}
          >
            Limpar seleção
          </button>
        )}
        <div style={{ maxHeight: 224, overflowY: "auto", padding: "4px 0" }}>
          {options.map((o) => {
            const isSelected = selected.includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => toggle(o)}
                style={{
                  width: "100%",
                  padding: "6px 12px",
                  textAlign: "left",
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: isSelected ? "rgba(37,99,235,0.06)" : "transparent",
                  fontWeight: isSelected ? 600 : 400,
                  border: "none",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "#f3f4f6"; }}
                onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 3,
                    border: isSelected ? "none" : "1px solid #d1d5db",
                    background: isSelected ? primaryColor : "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    color: "#fff",
                    fontSize: 10,
                  }}
                >
                  {isSelected && "✓"}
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
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr) auto", gap: 12, alignItems: "end" }}>
      {filterOrder.map((key) => (
        <div key={key}>
          <label
            style={{
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "#6b7280",
              display: "block",
              marginBottom: 4,
            }}
          >
            {filterLabels[key]}
          </label>
          <MultiSelect
            label={filterLabels[key]}
            options={options[key] || []}
            selected={filters[key] || []}
            onChange={(vals) => onChange(key, vals)}
          />
        </div>
      ))}
      {hasFilters && (
        <button
          type="button"
          onClick={() => filterOrder.forEach((k) => onChange(k, []))}
          style={{
            height: 36,
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "0 10px",
            fontSize: 11,
            fontWeight: 500,
            color: "#ef4444",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          <FilterX style={{ width: 14, height: 14 }} /> Limpar
        </button>
      )}
    </div>
  );
};
