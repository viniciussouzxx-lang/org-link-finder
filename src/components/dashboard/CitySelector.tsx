import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Search, X, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Props {
  label: string;
  cidades: string[];
  value: string | null;
  onChange: (v: string | null) => void;
  loading?: boolean;
  allowClear?: boolean;
}

export const CitySelector = ({ label, cidades, value, onChange, loading, allowClear }: Props) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => cidades.filter((c) => c.toLowerCase().includes(search.toLowerCase())),
    [cidades, search]
  );

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-muted-foreground">{label}</span>
        {allowClear && value && (
          <Button variant="ghost" size="sm" onClick={() => onChange(null)} className="h-6 px-2 text-xs">
            <X className="h-3 w-3 mr-1" /> Limpar
          </Button>
        )}
      </div>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between font-normal"
            disabled={loading}
          >
            {value || "Selecione uma cidade..."}
            <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar cidade..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9"
              />
            </div>
          </div>
          <ScrollArea className="max-h-60">
            {filtered.length === 0 ? (
              <div className="p-4 text-sm text-muted-foreground text-center">Nenhuma cidade encontrada</div>
            ) : (
              filtered.map((c) => (
                <button
                  key={c}
                  onClick={() => { onChange(c); setOpen(false); setSearch(""); }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${
                    c === value ? "bg-accent/10 text-accent font-medium" : ""
                  }`}
                >
                  {c}
                </button>
              ))
            )}
          </ScrollArea>
        </PopoverContent>
      </Popover>
    </Card>
  );
};
