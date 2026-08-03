import { useNavigate } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type DayCell = { day: number; label?: string; holiday?: boolean; carnival?: boolean };

const build = (
  name: string,
  weekStart: number,
  labels: (string | null)[]
): { name: string; weekStart: number; days: DayCell[] } => ({
  name,
  weekStart,
  days: labels.map((l, i) => {
    const day = i + 1;
    if (l === "Fer") return { day, label: "Fer", holiday: true };
    return l ? { day, label: l } : { day };
  }),
});

const _ = null;

const months = [
  build("Agosto", 6, [
    _, _, "1", "1", "1", "1", _,
    _, _, "2", "2", "2", "2", _,
    _, _, "3", "3", "3", "3", _,
    _, _, "4", "4", "4", "4", _,
    _, _, "5",
  ]),
  build("Setembro", 2, [
    "5", "5", "5", _, _, _, "Fer",
    "6", "6", "6", "6", _, _, "7",
    "7", "7", "7", _, _, _, "8",
    "8", "8", "8", _, _, _, "9",
    "9", "9",
  ]),
  build("Outubro", 4, [
    "9", _, _, _, "10", "10", "10",
    "10", _, _, _, "Fer", "11", "11",
    "Fer", "11", _, _, "12", "12", "12",
    "12", "11", _, _, "13", "13", "13",
    "13", _, _,
  ]),
  build("Novembro", 0, [
    _, "Fer", "14", "14", "14", "14", _,
    _, "15", "15", "15", "15", _, _,
    "Fer", "16", "16", "16", "16", "Fer", _,
    _, "17", "17", "17", "17", _, _,
    _, "18",
  ]),
  build("Dezembro", 2, [
    "18", "18", "18", _, _, _, "19",
    "19", "19", "19", _, _, _, "20",
    "20", "20", "20", _, _, _, _,
    _, _, _, "Fer", _, _, _,
    _, _, _,
  ]),
];

const weekDays = ["D", "S", "T", "Q", "Q", "S", "S"];

const turmas = [
  { dia: "Seg", periodo: "03/08 à 18/12" },
  { dia: "Ter", periodo: "04/08 à 18/12" },
  { dia: "Qua", periodo: "05/08 à 18/12" },
  { dia: "Qui", periodo: "06/08 à 18/12" },
  { dia: "Sex", periodo: "07/08 à 18/12" },
];

const entradaColors = [
  { bg: "#E6F1FB", color: "#185FA5", label: "Turmas de Agosto", data: "03/08/2026", encontros: "20 encontros" },
];

const entradaStarts: Record<string, { bg: string; color: string; label: string }> = {
  "Agosto-3": entradaColors[0],
};

const feriados = [
  { mes: "Setembro", nome: "Independência do Brasil", data: "7" },
  { mes: "Outubro", nome: "Nsa. Sra. Aparecida", data: "12" },
  { mes: "Outubro", nome: "Dia dos Professores", data: "15" },
  { mes: "Novembro", nome: "Finados", data: "2" },
  { mes: "Novembro", nome: "Proclamação da República", data: "15" },
  { mes: "Novembro", nome: "Consciência Negra", data: "20" },
  { mes: "Dezembro", nome: "Natal", data: "25" },
];


const cardCls = "rounded-xl bg-card p-5 border border-border shadow-sm";

const MonthGrid = ({ name, weekStart, days }: typeof months[0]) => {
  const blanks = Array.from({ length: weekStart }, (_, i) => i);
  return (
    <div className={cardCls}>
      <h3 className="mb-4 text-center text-[13px] font-semibold uppercase tracking-[0.08em] text-avp-blue font-display">
        {name}
      </h3>
      <div className="grid grid-cols-7 text-center gap-1">
        {weekDays.map((d, i) => (
          <div
            key={i}
            className="text-[10px] uppercase font-medium text-muted-foreground pb-1.5 tracking-wider"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 text-center gap-1">
        {blanks.map((i) => <div key={`b-${i}`} />)}
        {days.map((d) => {
          const entrada = entradaStarts[`${name}-${d.day}`];
          let style: React.CSSProperties = {
            fontSize: 11,
            minHeight: 26,
            borderRadius: 6,
            fontWeight: 400,
            color: "hsl(var(--muted-foreground))",
          };
          if (d.holiday) {
            style = { ...style, background: "hsl(var(--destructive) / 0.1)", color: "hsl(var(--destructive))", fontWeight: 600 };
          } else if (d.carnival) {
            style = { ...style, background: "hsl(var(--course-pill))", color: "hsl(var(--course-pill-foreground))", fontWeight: 600 };
          } else if (entrada) {
            style = { ...style, background: entrada.bg, color: entrada.color, fontWeight: 700 };
          } else if (d.label) {
            style = { ...style, background: "hsl(var(--home-blue-soft))", color: "hsl(var(--avp-blue))", fontWeight: 500 };
          }
          const titleText = d.holiday
            ? "Feriado"
            : d.carnival
              ? "Carnaval"
              : entrada
                ? `${entrada.label} • Aula ${d.label}`
                : d.label
                  ? `Aula ${d.label}`
                  : undefined;
          const cell = (
            <div
              style={style}
              className="flex items-center justify-center cursor-default px-1 py-1 transition-colors hover:brightness-95"
            >
              <span>{d.day}</span>
            </div>
          );
          return titleText ? (
            <Tooltip key={d.day} delayDuration={200}>
              <TooltipTrigger asChild>{cell}</TooltipTrigger>
              <TooltipContent side="right" sideOffset={4} className="text-[10px] font-semibold">
                {titleText}
              </TooltipContent>
            </Tooltip>
          ) : (
            <div key={d.day}>{cell}</div>
          );
        })}
      </div>
    </div>
  );
};

const SidePanel = () => (
  <div className={cardCls}>
    <h3 className="mb-1 text-center text-[13px] font-semibold uppercase tracking-[0.08em] text-avp-blue font-display">
      Turmas de Fevereiro
    </h3>
    <p className="text-[11px] text-muted-foreground text-center mb-4">
      Período: início e término
    </p>
    <div>
      {turmas.map((t) => (
        <div
          key={t.dia}
          className="flex justify-between py-2 text-[12px] border-b border-border last:border-0"
        >
          <span className="font-medium">{t.dia}</span>
          <span className="text-muted-foreground">{t.periodo}</span>
        </div>
      ))}
    </div>
    <div className="mt-4 space-y-1.5">
      {entradaColors.map((e) => (
        <div
          key={e.label}
          className="rounded-md px-2.5 py-1.5 flex justify-between items-center text-[11px]"
          style={{ background: e.bg, color: e.color }}
        >
          <span className="font-semibold">{e.label}</span>
          <span>{e.data} · {e.encontros}</span>
        </div>
      ))}
    </div>
    <div className="mt-4 pt-4 border-t border-border">
      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground mb-2">
        Legenda
      </p>
      <ul className="space-y-1.5 text-[11px]">
        {entradaColors.map((e) => (
          <li key={e.label} className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: e.bg, border: `1px solid ${e.color}` }} />
            <span className="text-foreground">{e.label}</span>
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-destructive/10 border border-destructive" />
          Feriado
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-avp-blue" />
          Evento
        </li>
      </ul>
    </div>
  </div>
);

const CalendarPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-home-surface text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Início
          </button>
          <h1 className="text-[15px] font-semibold">Calendário Escolar - 2026.1</h1>
          <a
            href="/calendario-2026-1.xlsx"
            download
            className="flex items-center gap-2 rounded-lg bg-avp-blue px-3 py-1.5 text-xs font-semibold text-white hover:bg-avp-blue/90"
          >
            <Download className="h-3.5 w-3.5" /> Excel
          </a>
        </div>
      </header>

      <TooltipProvider>
        <main className="mx-auto max-w-6xl p-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MonthGrid {...months[0]} />
            <MonthGrid {...months[1]} />
            <MonthGrid {...months[2]} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 mt-4 gap-4">
            <MonthGrid {...months[3]} />
            <MonthGrid {...months[4]} />
            <SidePanel />
          </div>

          <div className={`mt-4 ${cardCls}`}>
            <h3 className="mb-4 text-[14px] font-semibold text-avp-blue font-display">
              Feriados Nacionais
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {feriados.map((f, i) => (
                <div
                  key={i}
                  className="rounded-md px-3 py-2 bg-destructive/10 border border-destructive/20"
                >
                  <p className="text-[9px] uppercase tracking-[0.06em] text-destructive font-semibold">
                    {f.mes}
                  </p>
                  <p className="text-[12px] font-semibold text-destructive">{f.nome}</p>
                  <p className="text-[11px] text-destructive/80">Dia: {f.data}</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      </TooltipProvider>
    </div>
  );
};

export default CalendarPage;
