import { useMemo, useState } from "react";
import { Search, X, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface Props {
  label: string;
  cidades: string[];
  value: string | null;
  onChange: (v: string | null) => void;
  loading?: boolean;
  allowClear?: boolean;
}

export const DashboardCitySelect = ({ label, cidades, value, onChange, loading, allowClear }: Props) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => cidades.filter((c) => c.toLowerCase().includes(search.toLowerCase())),
    [cidades, search]
  );

  return (
    <div>
      <label style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "#6b7280", display: "block", marginBottom: 4 }}>
        {label}
      </label>
      <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setSearch(""); }}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={loading}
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
              color: value ? "#111827" : "#9ca3af",
              cursor: "pointer",
            }}
          >
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {value || "Selecione..."}
            </span>
            <div className="flex items-center gap-1">
              {allowClear && value && (
                <span
                  onClick={(e) => { e.stopPropagation(); onChange(null); }}
                  style={{ cursor: "pointer", color: "#9ca3af" }}
                >
                  <X className="h-3.5 w-3.5" />
                </span>
              )}
              <ChevronDown className="h-3.5 w-3.5" style={{ color: "#9ca3af" }} />
            </div>
          </button>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start" style={{ width: "var(--radix-popover-trigger-width)", borderRadius: 12 }}>
          <div style={{ borderBottom: "0.5px solid #e5e7eb", padding: 8 }}>
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-4 w-4" style={{ color: "#9ca3af" }} />
              <input
                placeholder="Buscar cidade..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: "100%", height: 32, paddingLeft: 32, paddingRight: 8, fontSize: 13, border: "0.5px solid #d1d5db", borderRadius: 8, outline: "none" }}
              />
            </div>
          </div>
          <div style={{ maxHeight: 240, overflowY: "auto", padding: "4px 0" }}>
            {filtered.length === 0 ? (
              <div style={{ padding: 16, textAlign: "center", fontSize: 13, color: "#9ca3af" }}>Nenhuma cidade</div>
            ) : (
              filtered.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => { onChange(c); setOpen(false); setSearch(""); }}
                  style={{
                    width: "100%",
                    padding: "6px 12px",
                    textAlign: "left",
                    fontSize: 13,
                    fontWeight: c === value ? 600 : 400,
                    background: c === value ? "#f3f4f6" : "transparent",
                    border: "none",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#f3f4f6")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = c === value ? "#f3f4f6" : "transparent")}
                >
                  {c}
                </button>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
