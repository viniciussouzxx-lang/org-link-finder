import { useParams, useNavigate } from "react-router-dom";
import { useCoursesByCidade } from "@/hooks/useCourses";
import { useMemo, useState, useDeferredValue } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ChevronRight, Filter, GraduationCap, Search } from "lucide-react";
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
  const deferredSearch = useDeferredValue(search);
  const [turnoFilter, setTurnoFilter] = useState("all");

  const toSentenceCase = (value: string) =>
    value
      .toLocaleLowerCase("pt-BR")
      .replace(/(^|[\s(—-])([\p{L}])/gu, (_, prefix, letter) => `${prefix}${letter.toLocaleUpperCase("pt-BR")}`)
      .replace(/\b(E|De|Da|Do|Das|Dos)\b/g, (word) => word.toLocaleLowerCase("pt-BR"));

  const formatTurno = (value: string) =>
    value
      .split(" ")
      .map((word, index) =>
        index > 0 && word.length <= 2 && word === word.toLocaleUpperCase("pt-BR")
          ? word
          : toSentenceCase(word)
      )
      .join(" ");

  const turnos = useMemo(() => {
    const set = new Set<string>();
    for (const c of courses) set.add(c.turno);
    return Array.from(set).sort();
  }, [courses]);

  const grouped = useMemo(() => {
    const map = new Map<string, Set<string>>();
    const seen = new Set<string>();
    const query = deferredSearch.toLowerCase();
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
      <div className="bg-avp-blue text-accent-foreground">
        <div className="container mx-auto px-4 py-4">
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
              <h1 className="text-[18px] font-medium text-accent-foreground">
                Cursos — {toSentenceCase(decodedCidade)}
              </h1>
              <p className="text-header-subtitle text-xs">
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
                  <h2 className="mb-3">
                    <span className="inline-flex rounded-full bg-course-pill px-2.5 py-[3px] text-[11px] font-medium text-course-pill-foreground">
                      {formatTurno(turno)}
                    </span>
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
                        className="flex w-full items-center justify-between gap-3 rounded-r-lg border border-l-[3px] border-border border-l-course-row-border bg-card px-[14px] py-[11px] text-left text-sm font-medium text-foreground transition-colors hover:border-l-primary hover:bg-course-row-hover active:border-l-avp-blue active:bg-course-row-active focus-visible:border-l-avp-blue focus-visible:bg-course-row-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                      >
                        <span>{toSentenceCase(curso)}</span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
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
