
import { useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DOCUMENT_CATEGORIES } from "@/lib/documentCategories";
import { DriveDocuments } from "@/components/documentos/DriveDocuments";

export const CityDocuments = ({
  unitId,
}: {
  cidade: string;
  unitId: string;
}) => {
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar por nome do documento..."
            className="pl-9"
          />
        </div>

        <Select
          value={categoria || "__all"}
          onValueChange={(value) =>
            setCategoria(value === "__all" ? "" : value)
          }
        >
          <SelectTrigger className="lg:w-[230px]">
            <SelectValue placeholder="Todas as categorias" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="__all">
              Todas as categorias
            </SelectItem>

            {DOCUMENT_CATEGORIES.map((category) => (
              <SelectItem
                key={category.key}
                value={category.key}
              >
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setRefreshVersion((version) => version + 1)
          }
        >
          <RefreshCw className="h-4 w-4" />
          Atualizar documentos
        </Button>
      </div>

      <DriveDocuments
        unitId={unitId}
        search={search.trim()}
        categoria={categoria}
        refreshVersion={refreshVersion}
      />
    </div>
  );
};
