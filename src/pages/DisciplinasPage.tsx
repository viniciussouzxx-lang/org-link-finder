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

  const toSentenceCase = (value: string) =>
    value
      .toLocaleLowerCase("pt-BR")
      .replace(/(^|[\s(—-])([\p{L}])/gu, (_, prefix, letter) => `${prefix}${letter.toLocaleUpperCase("pt-BR")}`)
      .replace(/\b(E|De|Da|Do|Das|Dos)\b/g, (word) => word.toLocaleLowerCase("pt-BR"));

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
            <BookOpen className="h-8 w-8 text-accent-foreground/70" />
            <div>
              <h1 className="text-[18px] font-medium text-accent-foreground">
                {toSentenceCase(decodedCurso)}
              </h1>
              <p className="text-header-subtitle text-xs">Disciplinas do curso</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded bg-header-badge px-2 py-0.5 text-[11px] font-normal text-header-badge-foreground">
                  {toSentenceCase(decodedCidade)}
                </span>
                {!isLoading && !error && (
                  <span className="rounded bg-header-badge px-2 py-0.5 text-[11px] font-normal text-header-badge-foreground">
                    {disciplinas.length} {disciplinas.length === 1 ? "disciplina" : "disciplinas"}
                  </span>
                )}
              </div>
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
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {disciplinas.map((d, i) => (
                <div
                  key={d.id}
                  className="rounded-[10px] border border-border bg-card px-[14px] py-[13px] transition-colors hover:border-primary hover:bg-course-row-hover"
                >
                  <span className="mb-2 inline-flex rounded bg-neutral-badge px-2 py-0.5 text-[11px] font-normal text-neutral-badge-foreground">
                    {i + 1}.
                  </span>
                  <p className="text-[13px] font-medium text-foreground">{toSentenceCase(d.nome_disciplina)}</p>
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
