import { useParams, useNavigate } from "react-router-dom";
import { useCoursesByCidade } from "@/hooks/useCourses";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { ArrowLeft, GraduationCap, Search, Filter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CoursesPage = () => {
  const { cidade } = useParams<{ cidade: string }>();
  const navigate = useNavigate();
  const decodedCidade = cidade ? decodeURIComponent(cidade) : "";
  const { data: courses = [], isLoading, error } = useCoursesByCidade(decodedCidade);
  const [search, setSearch] = useState("");
  const [turnoFilter, setTurnoFilter] = useState("all");

  const turnos = useMemo(() => {
    const set = new Set<string>();
    for (const c of courses) set.add(c.turno);
    return Array.from(set).sort();
  }, [courses]);

  const grouped = useMemo(() => {
    const map = new Map<string, Set<string>>();
    const seen = new Set<string>();
    const query = search.toLowerCase();
    for (const c of courses) {
      if (seen.has(c.curso_serie)) continue;
      if (query && !c.curso_serie.toLowerCase().includes(query)) continue;
      if (turnoFilter !== "all" && c.turno !== turnoFilter) continue;
      seen.add(c.curso_serie);
      if (!map.has(c.turno)) map.set(c.turno, new Set());
      map.get(c.turno)!.add(c.curso_serie);
    }
    return Array.from(map.entries()).map(([turno, cursos]) => ({
      turno,
      cursos: Array.from(cursos).sort(),
    }));
  }, [courses, search, turnoFilter]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-accent text-accent-foreground">
        <div className="container mx-auto px-4 py-6">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4 text-accent-foreground hover:bg-accent-foreground/20"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div className="flex items-center gap-3">
            <GraduationCap className="h-8 w-8 text-accent-foreground/70" />
            <div>
              <h1 className="text-2xl font-bold text-accent-foreground uppercase">
                Cursos — {decodedCidade}
              </h1>
              <p className="text-accent-foreground/70 text-sm">
                Selecione um curso para ver as disciplinas
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar curso..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={turnoFilter} onValueChange={setTurnoFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Turno" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os turnos</SelectItem>
                {turnos.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : error ? (
            <p className="text-destructive text-center">Erro ao carregar cursos.</p>
          ) : grouped.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">
              Nenhum curso encontrado para {decodedCidade}.
            </p>
          ) : (
            <div className="space-y-6">
              {grouped.map(({ turno, cursos }) => (
                <div key={turno}>
                  <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-primary" />
                    {turno}
                  </h2>
                  <div className="space-y-1">
                    {cursos.map((curso) => (
                      <button
                        key={curso}
                        onClick={() =>
                          navigate(
                            `/unidade/${encodeURIComponent(decodedCidade)}/cursos/${encodeURIComponent(curso)}`
                          )
                        }
                        className="w-full text-left px-4 py-3 rounded-lg border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-colors text-sm font-medium text-foreground"
                      >
                        {curso}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CoursesPage;
