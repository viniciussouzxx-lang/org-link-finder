import { useNavigate } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";

type DayCell = { day: number; label?: string; holiday?: boolean; carnival?: boolean };

const months: { name: string; weekStart: number; days: DayCell[] }[] = [
  {
    name: "Fevereiro",
    weekStart: 0, // 1 = Sunday (Dom)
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
    weekStart: 0, // 1 = Dom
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
    weekStart: 3, // 1 = Qua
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
    weekStart: 5, // 1 = Sex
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
    weekStart: 1, // 1 = Seg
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

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const turmas = [
  { dia: "Seg", periodo: "02/02 à 26/06" },
  { dia: "Ter", periodo: "03/02 à 26/06" },
  { dia: "Qua", periodo: "04/02 à 26/06" },
  { dia: "Qui", periodo: "05/02 à 26/06" },
  { dia: "Sex", periodo: "06/02 à 26/06" },
];

const entradas = [
  { label: "1ª. ENTRADA", data: "02/02/2026", encontros: "20 ENCONTROS" },
  { label: "2ª. ENTRADA", data: "23/02/2026", encontros: "18 ENCONTROS" },
  { label: "3ª. ENTRADA", data: "09/03/2026", encontros: "16 ENCONTROS" },
  { label: "4ª. ENTRADA", data: "23/03/2026", encontros: "14 ENCONTROS" },
];

const feriados = [
  { mes: "Fevereiro", nome: "Carnaval", data: "16 à 20" },
  { mes: "Abril", nome: "Sexta-feira Santa", data: "3" },
  { mes: "Abril", nome: "Tiradentes", data: "21" },
  { mes: "Maio", nome: "Dia do Trabalho", data: "1" },
  { mes: "Junho", nome: "Corpus Christi", data: "4" },
];

const entradaStarts: Record<string, { bg: string; color: string; label: string }> = {
  "Fevereiro-2": { bg: "#E6F1FB", color: "#185FA5", label: "1ª entrada" },
  "Fevereiro-23": { bg: "#EAF3DE", color: "#3B6D11", label: "2ª entrada" },
  "Março-9": { bg: "#FAEEDA", color: "#854F0B", label: "3ª entrada" },
  "Março-23": { bg: "#FBEAF0", color: "#993556", label: "4ª entrada" },
};

const MonthGrid = ({ name, weekStart, days }: typeof months[0]) => {
  const blanks = Array.from({ length: weekStart }, (_, i) => i);
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h3 className="mb-3 text-center text-base font-semibold text-avp-blue">{name}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-muted-foreground">
        {weekDays.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[12px]">
        {blanks.map((i) => (
          <div key={`b-${i}`} />
        ))}
        {days.map((d) => {
          const entrada = entradaStarts[`${name}-${d.day}`];
          const useEntrada = entrada && !d.holiday && !d.carnival;
          const bg = d.carnival
            ? "bg-yellow-100 text-yellow-900"
            : d.holiday
              ? "bg-red-100 text-red-700 font-semibold"
              : useEntrada
                ? "font-semibold"
                : d.label
                  ? "bg-home-blue-soft text-avp-blue font-semibold"
                  : "bg-muted/40 text-foreground";
          const inlineStyle = useEntrada ? { backgroundColor: entrada.bg, color: entrada.color } : undefined;
          return (
            <div
              key={d.day}
              title={d.label && !d.holiday && !d.carnival ? `Aula ${d.label}` : d.label}
              style={inlineStyle}
              className={`group relative flex items-center justify-center rounded-md px-1 py-1.5 min-h-[44px] cursor-default ${bg}`}
            >
              <span className="text-[12px] leading-none font-medium">{d.day}</span>
              {d.label && (
                <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 translate-x-3 opacity-0 group-hover:opacity-100 transition-opacity bg-foreground text-background text-[10px] font-semibold rounded px-1.5 py-0.5 whitespace-nowrap z-10 ml-4">
                  {d.holiday ? "Feriado" : d.carnival ? "Carnaval" : useEntrada ? `${entrada.label} • Aula ${d.label}` : `Aula ${d.label}`}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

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

      <main className="mx-auto max-w-6xl px-6 py-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {months.map((m) => (
            <MonthGrid key={m.name} {...m} />
          ))}

          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-3 text-center text-base font-semibold text-avp-blue">Turmas de Fevereiro</h3>
            <p className="text-[11px] text-muted-foreground mb-2">Período: Início e Término</p>
            <table className="w-full text-[12px]">
              <tbody>
                {turmas.map((t) => (
                  <tr key={t.dia} className="border-b border-border last:border-0">
                    <td className="py-1.5 font-semibold">{t.dia}</td>
                    <td className="py-1.5 text-right">{t.periodo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 space-y-1.5">
              {entradas.map((e, idx) => {
                const colors = [
                  { bg: "#E6F1FB", color: "#185FA5" },
                  { bg: "#EAF3DE", color: "#3B6D11" },
                  { bg: "#FAEEDA", color: "#854F0B" },
                  { bg: "#FBEAF0", color: "#993556" },
                ][idx];
                return (
                  <div key={e.label} className="flex justify-between text-[11.5px] rounded px-2 py-1.5" style={{ backgroundColor: colors.bg }}>
                    <span className="font-semibold" style={{ color: colors.color }}>{e.label}: {e.data}</span>
                    <span className="text-muted-foreground">{e.encontros}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 border-t border-border pt-3">
              <p className="text-[11px] font-semibold text-muted-foreground mb-2">Legenda</p>
              <ul className="space-y-1 text-[11.5px]">
                <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: "#E6F1FB", border: "1px solid #185FA5" }} /> 1ª entrada (02/02)</li>
                <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: "#EAF3DE", border: "1px solid #3B6D11" }} /> 2ª entrada (23/02)</li>
                <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: "#FAEEDA", border: "1px solid #854F0B" }} /> 3ª entrada (09/03)</li>
                <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: "#FBEAF0", border: "1px solid #993556" }} /> 4ª entrada (23/03)</li>
                <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm bg-red-100 border border-red-400" /> Feriado</li>
                <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm bg-foreground" /> Evento</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 text-base font-semibold text-avp-blue">Feriados Nacionais</h3>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {feriados.map((f, i) => (
              <div key={i} className="rounded-lg bg-red-50 border border-red-200 px-3 py-2">
                <p className="text-[10px] uppercase font-semibold text-red-600">{f.mes}</p>
                <p className="text-[13px] font-semibold text-red-900">{f.nome}</p>
                <p className="text-[12px] text-red-700">Dia: {f.data}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] italic text-muted-foreground">
            (*) As reposições de aula, em função dos feriados locais, deverão ser compensadas nas sextas-feiras.
          </p>
        </div>
      </main>
    </div>
  );
};

export default CalendarPage;
