import { forwardRef, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Search, X, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Props {
  label: string;
  cidades: string[];
  value: string | null;
  onChange: (v: string | null) => void;
  loading?: boolean;
  allowClear?: boolean;
}

export const CitySelector = forwardRef<HTMLDivElement, Props>(
  ({ label, cidades, value, onChange, loading, allowClear }, ref) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const filtered = useMemo(
      () => cidades.filter((c) => c.toLowerCase().includes(search.toLowerCase())),
      [cidades, search]
    );

    const handleOpenChange = (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (!nextOpen) setSearch("");
    };

    const handleSelect = (cidade: string) => {
      onChange(cidade);
      setOpen(false);
      setSearch("");
    };

    return (
      <Card ref={ref} className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-muted-foreground">{label}</span>
          {allowClear && value && (
            <Button variant="ghost" size="sm" type="button" onClick={() => onChange(null)} className="h-6 px-2 text-xs">
              <X className="mr-1 h-3 w-3" /> Limpar
            </Button>
          )}
        </div>
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between font-normal"
              disabled={loading}
            >
              {value || "Selecione uma cidade..."}
              <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
            <div className="border-b p-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar cidade..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 pl-8"
                />
              </div>
            </div>
            <div className="max-h-60 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Nenhuma cidade encontrada</div>
              ) : (
                filtered.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleSelect(c)}
                    className={`w-full px-3 py-2 text-left text-sm transition-colors hover:bg-muted ${
                      c === value ? "bg-accent text-accent-foreground font-medium" : ""
                    }`}
                  >
                    {c}
                  </button>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      </Card>
    );
  }
);

CitySelector.displayName = "CitySelector";
