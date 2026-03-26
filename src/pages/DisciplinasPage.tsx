import { useParams, useNavigate } from "react-router-dom";
import { useDisciplinas } from "@/hooks/useCourses";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, BookOpen } from "lucide-react";

const DisciplinasPage = () => {
  const { cidade, cursoSerie } = useParams<{ cidade: string; cursoSerie: string }>();
  const navigate = useNavigate();
  const decodedCidade = cidade ? decodeURIComponent(cidade) : "";
  const decodedCurso = cursoSerie ? decodeURIComponent(cursoSerie) : "";
  const { data: disciplinas = [], isLoading, error } = useDisciplinas(decodedCidade, decodedCurso);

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
            <BookOpen className="h-8 w-8 text-accent-foreground/70" />
            <div>
              <h1 className="text-xl font-bold text-accent-foreground">
                {decodedCurso}
              </h1>
              <p className="text-accent-foreground/70 text-sm uppercase">
                {decodedCidade}
                {!isLoading && !error && (
                  <span className="ml-2 text-accent-foreground/50">
                    • {disciplinas.length} {disciplinas.length === 1 ? "disciplina" : "disciplinas"}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          ) : error ? (
            <p className="text-destructive text-center">Erro ao carregar disciplinas.</p>
          ) : disciplinas.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">
              Nenhuma disciplina encontrada.
            </p>
          ) : (
            <div className="space-y-1">
              {disciplinas.map((d, i) => (
                <div
                  key={d.id}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border bg-card text-sm text-foreground"
                >
                  <span className="text-muted-foreground font-mono text-xs w-6 text-right shrink-0">
                    {i + 1}.
                  </span>
                  {d.nome_disciplina}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DisciplinasPage;
