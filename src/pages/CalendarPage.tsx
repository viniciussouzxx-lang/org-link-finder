import { useNavigate } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type DayCell = { day: number; label?: string; holiday?: boolean; carnival?: boolean };

const months: { name: string; weekStart: number; days: DayCell[] }[] = [
  {
    name: "Fevereiro",
    weekStart: 0,
    days: [
      { day: 1 },
      { day: 2, label: "1" }, { day: 3, label: "1" }, { day: 4, label: "1" }, { day: 5, label: "1" },
      { day: 6 }, { day: 7 }, { day: 8 },
      { day: 9, label: "2" }, { day: 10, label: "2" }, { day: 11, label: "2" }, { day: 12, label: "2" },
      { day: 13 }, { day: 14 }, { day: 15 },
      { day: 16, label: "Carnaval", carnival: true }, { day: 17, label: "Carnaval", carnival: true },
      { day: 18, label: "Carnaval", carnival: true }, { day: 19, label: "Carnaval", carnival: true },
      { day: 20, label: "Carnaval", carnival: true },
      { day: 21 }, { day: 22 },
      { day: 23, label: "3" }, { day: 24, label: "3" }, { day: 25, label: "3" }, { day: 26, label: "3" },
      { day: 27 }, { day: 28 },
    ],
  },
  {
    name: "Março",
    weekStart: 0,
    days: [
      { day: 1 },
      { day: 2, label: "4" }, { day: 3, label: "4" }, { day: 4, label: "4" }, { day: 5, label: "4" },
      { day: 6 }, { day: 7 }, { day: 8 },
      { day: 9, label: "5" }, { day: 10, label: "5" }, { day: 11, label: "5" }, { day: 12, label: "5" },
      { day: 13 }, { day: 14 }, { day: 15 },
      { day: 16, label: "6" }, { day: 17, label: "6" }, { day: 18, label: "6" }, { day: 19, label: "6" },
      { day: 20 }, { day: 21 }, { day: 22 },
      { day: 23, label: "7" }, { day: 24, label: "7" }, { day: 25, label: "7" }, { day: 26, label: "7" },
      { day: 27 }, { day: 28 }, { day: 29 },
      { day: 30, label: "8" }, { day: 31, label: "8" },
    ],
  },
  {
    name: "Abril",
    weekStart: 3,
    days: [
      { day: 1, label: "8" }, { day: 2, label: "8" }, { day: 3, label: "Fer", holiday: true }, { day: 4 },
      { day: 5 }, { day: 6, label: "9" }, { day: 7, label: "9" }, { day: 8, label: "9" }, { day: 9, label: "9" },
      { day: 10 }, { day: 11 }, { day: 12 },
      { day: 13, label: "10" }, { day: 14, label: "10" }, { day: 15, label: "10" }, { day: 16, label: "10" },
      { day: 17 }, { day: 18 }, { day: 19 },
      { day: 20, label: "11" }, { day: 21, label: "Fer", holiday: true }, { day: 22, label: "11" },
      { day: 23, label: "11" }, { day: 24, label: "11" },
      { day: 25 }, { day: 26 },
      { day: 27, label: "12" }, { day: 28, label: "12" }, { day: 29, label: "12" }, { day: 30, label: "12" },
    ],
  },
  {
    name: "Maio",
    weekStart: 5,
    days: [
      { day: 1, label: "Fer", holiday: true }, { day: 2 }, { day: 3 },
      { day: 4, label: "13" }, { day: 5, label: "13" }, { day: 6, label: "13" }, { day: 7, label: "13" },
      { day: 8 }, { day: 9 }, { day: 10 },
      { day: 11, label: "14" }, { day: 12, label: "14" }, { day: 13, label: "14" }, { day: 14, label: "14" },
      { day: 15 }, { day: 16 }, { day: 17 },
      { day: 18, label: "15" }, { day: 19, label: "15" }, { day: 20, label: "15" }, { day: 21, label: "15" },
      { day: 22 }, { day: 23 }, { day: 24 },
      { day: 25, label: "16" }, { day: 26, label: "16" }, { day: 27, label: "16" }, { day: 28, label: "16" },
      { day: 29 }, { day: 30 }, { day: 31 },
    ],
  },
  {
    name: "Junho",
    weekStart: 1,
    days: [
      { day: 1, label: "17" }, { day: 2, label: "17" }, { day: 3, label: "17" },
      { day: 4, label: "Fer", holiday: true }, { day: 5, label: "17" }, { day: 6 }, { day: 7 },
      { day: 8, label: "18" }, { day: 9, label: "18" }, { day: 10, label: "18" }, { day: 11, label: "18" },
      { day: 12 }, { day: 13 }, { day: 14 },
      { day: 15, label: "19" }, { day: 16, label: "19" }, { day: 17, label: "19" }, { day: 18, label: "19" },
      { day: 19 }, { day: 20 }, { day: 21 },
      { day: 22, label: "20" }, { day: 23, label: "20" }, { day: 24, label: "20" }, { day: 25, label: "20" },
      { day: 26 }, { day: 27 }, { day: 28 }, { day: 29 }, { day: 30 },
    ],
  },
];

const weekDays = ["D", "S", "T", "Q", "Q", "S", "S"];

const turmas = [
  { dia: "Seg", periodo: "02/02 à 26/06" },
  { dia: "Ter", periodo: "03/02 à 26/06" },
  { dia: "Qua", periodo: "04/02 à 26/06" },
  { dia: "Qui", periodo: "05/02 à 26/06" },
  { dia: "Sex", periodo: "06/02 à 26/06" },
];

const entradaColors = [
  { bg: "#E6F1FB", color: "#185FA5", label: "1ª entrada", data: "02/02/2026", encontros: "20 encontros" },
  { bg: "#EAF3DE", color: "#3B6D11", label: "2ª entrada", data: "23/02/2026", encontros: "18 encontros" },
  { bg: "#FAEEDA", color: "#854F0B", label: "3ª entrada", data: "09/03/2026", encontros: "16 encontros" },
  { bg: "#FBEAF0", color: "#993556", label: "4ª entrada", data: "23/03/2026", encontros: "14 encontros" },
];

const entradaStarts: Record<string, { bg: string; color: string; label: string }> = {
  "Fevereiro-2": entradaColors[0],
  "Fevereiro-23": entradaColors[1],
  "Março-9": entradaColors[2],
  "Março-23": entradaColors[3],
};

const feriados = [
  { mes: "Fevereiro", nome: "Carnaval", data: "16 a 20" },
  { mes: "Abril", nome: "Sexta-feira Santa", data: "3" },
  { mes: "Abril", nome: "Tiradentes", data: "21" },
  { mes: "Maio", nome: "Dia do Trabalho", data: "1" },
  { mes: "Junho", nome: "Corpus Christi", data: "4" },
];

const cardCls = "rounded-lg bg-white p-4";
const cardStyle: React.CSSProperties = { border: "0.5px solid hsl(var(--border))" };

const MonthGrid = ({ name, weekStart, days }: typeof months[0]) => {
  const blanks = Array.from({ length: weekStart }, (_, i) => i);
  return (
    <div className={cardCls} style={cardStyle}>
      <h3
        className="mb-3 text-center"
        style={{ fontSize: 12, fontWeight: 500, color: "#185FA5", textTransform: "uppercase", letterSpacing: "0.07em" }}
      >
        {name}
      </h3>
      <div className="grid grid-cols-7 text-center" style={{ gap: 2 }}>
        {weekDays.map((d, i) => (
          <div
            key={i}
            style={{ fontSize: 10, textTransform: "uppercase", color: "hsl(var(--muted-foreground))", paddingBottom: 4 }}
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 text-center" style={{ gap: 2 }}>
        {blanks.map((i) => <div key={`b-${i}`} />)}
        {days.map((d) => {
          const entrada = entradaStarts[`${name}-${d.day}`];
          let style: React.CSSProperties = {
            fontSize: 11,
            minHeight: 22,
            borderRadius: 5,
            fontWeight: 400,
            color: "hsl(var(--muted-foreground))",
          };
          if (d.holiday) {
            style = { ...style, background: "#FCEBEB", color: "#A32D2D", fontWeight: 500 };
          } else if (d.carnival) {
            style = { ...style, background: "#FAEEDA", color: "#633806", fontWeight: 500 };
          } else if (entrada) {
            style = { ...style, background: entrada.bg, color: entrada.color, fontWeight: 700 };
          } else if (d.label) {
            style = { ...style, background: "#E6F1FB", color: "#185FA5", fontWeight: 500 };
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
              className="flex items-center justify-center cursor-default px-1 py-1"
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
  <div className={cardCls} style={cardStyle}>
    <h3
      className="mb-1 text-center"
      style={{ fontSize: 12, fontWeight: 500, color: "#185FA5", textTransform: "uppercase", letterSpacing: "0.07em" }}
    >
      Turmas de Fevereiro
    </h3>
    <p style={{ fontSize: 11, color: "hsl(var(--muted-foreground))" }} className="text-center mb-3">
      Período: início e término
    </p>
    <div>
      {turmas.map((t) => (
        <div
          key={t.dia}
          className="flex justify-between py-1.5"
          style={{ fontSize: 12, borderBottom: "0.5px solid hsl(var(--border))" }}
        >
          <span style={{ fontWeight: 500 }}>{t.dia}</span>
          <span style={{ color: "hsl(var(--muted-foreground))" }}>{t.periodo}</span>
        </div>
      ))}
    </div>
    <div className="mt-3 space-y-1.5">
      {entradaColors.map((e) => (
        <div
          key={e.label}
          className="rounded-md px-2.5 py-1.5 flex justify-between items-center"
          style={{ background: e.bg, color: e.color, fontSize: 11 }}
        >
          <span style={{ fontWeight: 600 }}>{e.label}</span>
          <span>{e.data} · {e.encontros}</span>
        </div>
      ))}
    </div>
    <div className="mt-3 pt-3" style={{ borderTop: "0.5px solid hsl(var(--border))" }}>
      <p style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "hsl(var(--muted-foreground))" }} className="mb-2">
        Legenda
      </p>
      <ul className="space-y-1" style={{ fontSize: 11 }}>
        {entradaColors.map((e) => (
          <li key={e.label} className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: e.bg, border: `1px solid ${e.color}` }} />
            <span style={{ color: "hsl(var(--foreground))" }}>{e.label}</span>
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "#FCEBEB", border: "1px solid #A32D2D" }} />
          Feriado
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "#185FA5" }} />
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
        <main className="mx-auto max-w-6xl" style={{ padding: "1.25rem" }}>
          <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 12 }}>
            <MonthGrid {...months[0]} />
            <MonthGrid {...months[1]} />
            <MonthGrid {...months[2]} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 mt-3" style={{ gap: 12 }}>
            <MonthGrid {...months[3]} />
            <MonthGrid {...months[4]} />
            <SidePanel />
          </div>

          <div className={`mt-3 ${cardCls}`} style={cardStyle}>
            <h3 className="mb-3" style={{ fontSize: 13, fontWeight: 500, color: "#185FA5" }}>
              Feriados Nacionais
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" style={{ gap: 8 }}>
              {feriados.map((f, i) => (
                <div
                  key={i}
                  style={{
                    background: "#FCEBEB",
                    border: "0.5px solid #F7C1C1",
                    borderRadius: 6,
                    padding: "8px 10px",
                  }}
                >
                  <p style={{ fontSize: 9, textTransform: "uppercase", color: "#A32D2D", letterSpacing: "0.06em" }}>
                    {f.mes}
                  </p>
                  <p style={{ fontSize: 12, fontWeight: 500, color: "#791F1F" }}>{f.nome}</p>
                  <p style={{ fontSize: 11, color: "#A32D2D" }}>Dia: {f.data}</p>
                </div>
              ))}
            </div>
            <p
              style={{ fontSize: 11, fontStyle: "italic", color: "hsl(var(--muted-foreground))" }}
              className="mt-3"
            >
              (*) As reposições de aula, em função dos feriados locais, deverão ser compensadas nas sextas-feiras.
            </p>
          </div>
        </main>
      </TooltipProvider>
    </div>
  );
};

export default CalendarPage;
