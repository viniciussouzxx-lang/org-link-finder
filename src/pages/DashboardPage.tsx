import { useState, useMemo } from "react";
import {
  useCidades,
  useDashboardData,
  useDashboardLastUpdate,
  DashboardRecord,
  TURNO_ORDER,
} from "@/hooks/useDashboardData";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { BarChart3, Building2, Wifi, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DashboardTotalCard } from "@/components/dashboard/DashboardTotalCard";
import { DashboardRanking } from "@/components/dashboard/DashboardRanking";
import { DashboardMetricCards } from "@/components/dashboard/DashboardMetricCards";
import { DashboardBarChart } from "@/components/dashboard/DashboardBarChart";
import { DashboardCitySelect } from "@/components/dashboard/DashboardCitySelect";
import { DashboardExportButtons } from "@/components/dashboard/DashboardExportButtons";
import { DashboardPdfReport } from "@/components/dashboard/DashboardPdfReport";
import { CustomReportDialog } from "@/components/dashboard/CustomReportDialog";
import { useAuth } from "@/hooks/useAuth";
import { useRoomData } from "@/hooks/useRoomData";
import { useThemePrimary } from "@/hooks/useThemePrimary";
import { useDashboardTheme } from "@/hooks/useDashboardTheme";

const TURNOS_VIRTUAIS = ["EAD", "FLEX", "SEMIPRESENCIAL"];

const COLOR_ORANGE = "#f97316";
const COLOR_ACCENT = "#10b981";

function applyFilters(data: DashboardRecord[], filters: Record<string, string[]>) {
  return data.filter((r) => {
    if (filters.turno?.length && !filters.turno.includes(r.turno)) return false;
    if (filters.serie?.length && !filters.serie.includes(String(r.semestre))) return false;
    if (filters.modalidade?.length) {
      const mod = r.modalidade ?? "";
      if (!filters.modalidade.includes(mod)) return false;
    }
    if (filters.curso?.length && !filters.curso.includes(r.curso)) return false;
    return true;
  });
}

export interface TurnoAgg {
  turno: string;
  total: number;
  ies?: "AVP" | "UNIGRANDE";
}

export const RANKING_ORDER = [
  "MANHÃ",
  "MANHÃ M1",
  "MANHÃ M2",
  "MANHÃ M3",
  "TARDE",
  "TARDE T1",
  "TARDE T2",
  "NOITE",
  "NOITE N1",
  "NOITE N2",
  "NOITE N3",
  "NOITE AB",
  "NOITE CD",
  "NOITE EF",
  "FLEX",
  "EAD",
  "SEMIPRESENCIAL",
];

const AVP_TURNOS = new Set([
  "MANHÃ M1",
  "MANHÃ M2",
  "MANHÃ M3",
  "NOITE N1",
  "NOITE N2",
  "NOITE N3",
  "TARDE T1",
  "TARDE T2",
]);

const UNIGRANDE_TURNOS = new Set(["NOITE AB", "NOITE CD", "NOITE EF", "TARDE", "FLEX", "SEMIPRESENCIAL"]);

function aggregateByTurno(data: DashboardRecord[]): TurnoAgg[] {
  const map: Record<string, { total: number; avp: number; uni: number }> = {};

  data.forEach((r) => {
    if (!map[r.turno]) map[r.turno] = { total: 0, avp: 0, uni: 0 };
    map[r.turno].total += r.enturmado;
    if (r.ies === "AVP") map[r.turno].avp += r.enturmado;
    else if (r.ies === "UNIGRANDE") map[r.turno].uni += r.enturmado;
  });

  return Object.entries(map)
    .map(([turno, v]): TurnoAgg => {
      let ies: "AVP" | "UNIGRANDE" | undefined;
      if (AVP_TURNOS.has(turno)) ies = "AVP";
      else if (UNIGRANDE_TURNOS.has(turno)) ies = "UNIGRANDE";
      else ies = v.avp >= v.uni ? "AVP" : "UNIGRANDE";
      return { turno, total: v.total, ies };
    })
    .sort((a, b) => {
      const ia = RANKING_ORDER.indexOf(a.turno);
      const ib = RANKING_ORDER.indexOf(b.turno);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    })
    .filter((t) => t.total > 0);
}

export const COLOR_CITY2 = "#f97316";

const MODO_OPTIONS = ["Todos", "AVP", "UNIGRANDE"] as const;
const NAME_STORAGE_PREFIX = "avp_user_name_";

type TipoDashboard = "PRESENCIAL" | "VIRTUAL";

const normalizeTurno = (turno: string) => turno.trim().toLocaleUpperCase("pt-BR");

// ─── Segmented toggle (Todos / AVP / UNIGRANDE) ───────────────────────────────
const ModoToggle = ({ value, onChange, primaryColor }: { value: string; onChange: (v: string) => void; primaryColor: string }) => {
  const theme = useDashboardTheme();
  return (
    <div
      style={{
        display: "inline-flex",
        border: `0.5px solid ${theme.cardBorder}`,
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      {MODO_OPTIONS.map((m) => {
        const active = value === m;
        return (
          <button
            key={m}
            type="button"
            onClick={() => onChange(m)}
            style={{
              padding: "5px 14px",
              fontSize: 12,
              fontWeight: active ? 600 : 400,
              border: "none",
              borderRight: m !== "UNIGRANDE" ? `0.5px solid ${theme.cardBorder}` : "none",
              background: active ? primaryColor : theme.cardBg,
              color: active ? "#fff" : theme.textMuted,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {m}
          </button>
        );
      })}
    </div>
  );
};

const formatLastUpdate = (dateStr: string | null | undefined) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return (
    d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) +
    " " +
    d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  );
};

// ─── Room cards ───────────────────────────────────────────────────────────────
const RoomCountCards = ({ roomData, selectedTurnos = [], primaryColor }: { roomData: any; selectedTurnos?: string[]; primaryColor: string }) => {
  const theme = useDashboardTheme();
  if (!roomData) return null;

  const totalSalas = roomData.totalSalas ?? 0;
  const usage = roomData.usage ?? [];

  const selectedSet = new Set(selectedTurnos.map(normalizeTurno));
  const hasTurnoFilter = selectedSet.size > 0;
  const turnoIsSelected = (turno: string) => (!hasTurnoFilter ? true : selectedSet.has(normalizeTurno(turno)));

  const get = (turno: string) => {
    if (!turnoIsSelected(turno)) return 0;
    return usage.find((u: any) => normalizeTurno(u.turno) === normalizeTurno(turno))?.salas_usadas ?? 0;
  };

  const noiteGeral = get("Noite");
  const par1 = get("Noite N1") + get("Noite AB");
  const par2 = get("Noite N2") + get("Noite CD");
  const par3 = get("Noite N3") + get("Noite EF");
  const picoNoturno = Math.max(par1, par2, par3) + noiteGeral;
  const picoManha = Math.max(get("Manhã M1"), get("Manhã M2"), get("Manhã"));
  const picoTarde = Math.max(get("Tarde T1"), get("Tarde T2"), get("Tarde"));
  const totalUtilizadas = Math.max(picoNoturno, picoManha, picoTarde);
  const totalDisponiveis = Math.max(0, totalSalas - totalUtilizadas);

  const cards = [
    { label: "Total de salas", value: totalSalas, accentColor: primaryColor },
    { label: "Total de salas utilizadas", value: totalUtilizadas, accentColor: COLOR_ORANGE },
    { label: "Total disponíveis", value: totalDisponiveis, accentColor: COLOR_ACCENT },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {/* Notice */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "7px 12px",
          background: theme.surfaceBg,
          border: `0.5px solid ${theme.cardBorder}`,
          borderRadius: 8,
          fontSize: 12,
          color: theme.textMuted,
        }}
      >
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        Os cards de salas consideram apenas o filtro de turno.
      </div>

      {/* Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {cards.map((card) => (
          <div
            key={card.label}
            style={{
              background: theme.cardBg,
              borderRadius: 12,
              border: `0.5px solid ${theme.cardBorder}`,
              borderTop: `2.5px solid ${card.accentColor}`,
              padding: "14px 16px",
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 600,
                color: theme.textMuted,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 6,
              }}
            >
              {card.label}
            </div>
            <div style={{ fontSize: 26, fontWeight: 500, color: theme.textPrimary }}>{card.value.toLocaleString("pt-BR")}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const DashboardPage = () => {
  const navigate = useNavigate();
  const { email } = useAuth();
  const COLOR_PRIMARY = useThemePrimary();
  const COLOR_CITY1 = COLOR_PRIMARY;
  const theme = useDashboardTheme();
  const [tipo, setTipo] = useState<TipoDashboard | null>(null);
  const { data: lastUpdate } = useDashboardLastUpdate();
  const { data: cidades = [], isLoading: loadingCidades } = useCidades();
  const [cidade1, setCidade1] = useState<string | null>(null);
  const [cidade2, setCidade2] = useState<string | null>(null);
  const [modo1, setModo1] = useState("Todos");
  const [modo2, setModo2] = useState("Todos");
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  const { data: raw1 = [], isLoading: loading1 } = useDashboardData(cidade1);
  const { data: raw2 = [], isLoading: loading2 } = useDashboardData(cidade2);
  const { data: roomData, isLoading: loadingRoom } = useRoomData(tipo === "PRESENCIAL" ? cidade1 : null);

  const tipoFiltered1 = useMemo(() => {
    if (!tipo) return raw1;
    return raw1.filter((r) =>
      tipo === "VIRTUAL" ? TURNOS_VIRTUAIS.includes(r.turno) : !TURNOS_VIRTUAIS.includes(r.turno),
    );
  }, [raw1, tipo]);

  const tipoFiltered2 = useMemo(() => {
    if (!tipo) return raw2;
    return raw2.filter((r) =>
      tipo === "VIRTUAL" ? TURNOS_VIRTUAIS.includes(r.turno) : !TURNOS_VIRTUAIS.includes(r.turno),
    );
  }, [raw2, tipo]);

  const modoFiltered1 = useMemo(() => {
    const base = tipoFiltered1.filter((r) => r.ies === "AVP" || r.ies === "UNIGRANDE");
    return modo1 === "Todos" ? base : base.filter((r) => r.ies === modo1);
  }, [tipoFiltered1, modo1]);

  const modoFiltered2 = useMemo(() => {
    const base = tipoFiltered2.filter((r) => r.ies === "AVP" || r.ies === "UNIGRANDE");
    return modo2 === "Todos" ? base : base.filter((r) => r.ies === modo2);
  }, [tipoFiltered2, modo2]);

  const filtered1 = useMemo(() => applyFilters(modoFiltered1, filters), [modoFiltered1, filters]);
  const filtered2 = useMemo(() => applyFilters(modoFiltered2, filters), [modoFiltered2, filters]);

  const byTurno1 = useMemo(() => aggregateByTurno(filtered1), [filtered1]);
  const byTurno2 = useMemo(() => aggregateByTurno(filtered2), [filtered2]);
  const total1 = useMemo(() => filtered1.reduce((s, r) => s + r.enturmado, 0), [filtered1]);
  const total2 = useMemo(() => filtered2.reduce((s, r) => s + r.enturmado, 0), [filtered2]);

  const filterOptions = useMemo(() => {
    const keys = ["curso", "serie", "turno", "modalidade"] as const;
    const result: Record<string, string[]> = {};
    const hasCity2 = modoFiltered2.length > 0;

    for (const key of keys) {
      const otherFilters = { ...filters };
      delete otherFilters[key];

      const extractVal = (r: DashboardRecord) => {
        if (key === "serie") return String(r.semestre);
        if (key === "modalidade") return r.modalidade ?? "";
        return (r as any)[key] as string;
      };

      const getVals = (data: DashboardRecord[]) => {
        const subset = applyFilters(data, otherFilters);
        const s = new Set<string>();
        subset.forEach((r) => {
          const v = extractVal(r);
          if (v) s.add(v);
        });
        return s;
      };

      const vals1 = getVals(modoFiltered1);
      let finalVals: Set<string>;

      if (hasCity2) {
        const vals2 = getVals(modoFiltered2);
        finalVals = new Set([...vals1].filter((v) => vals2.has(v)));
      } else {
        finalVals = vals1;
      }

      if (key === "turno") {
        result[key] = TURNO_ORDER.filter((t) => finalVals.has(t));
        const extra = [...finalVals].filter((t) => !TURNO_ORDER.includes(t)).sort();
        result[key] = [...result[key], ...extra];
      } else if (key === "serie") {
        result[key] = [...finalVals].sort((a, b) => Number(a) - Number(b));
      } else {
        result[key] = [...finalVals].sort();
      }
    }

    return result;
  }, [modoFiltered1, modoFiltered2, filters]);

  const handleFilterChange = (key: string, values: string[]) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (values.length === 0) delete next[key];
      else next[key] = values;
      return next;
    });
  };

  const comparing = !!cidade2 && filtered2.length > 0;

  const userName = useMemo(() => {
    if (!email) return "Vinicius";
    return localStorage.getItem(NAME_STORAGE_PREFIX + email.toLowerCase().trim())?.trim() || "Vinicius";
  }, [email]);

  // ── Type selection screen ──────────────────────────────────────────────────
  if (!tipo) {
    return (
      <div className="min-h-screen" style={{ background: theme.surfaceBg }}>
        <header className="sticky top-0 z-50 bg-accent text-accent-foreground shadow-md">
          <div className="flex items-center gap-3 px-4 py-3">
            <BarChart3 className="h-5 w-5" />
            <div>
              <h1 className="text-lg font-bold leading-tight">Dashboard Acadêmico</h1>
              {lastUpdate && (
                <p style={{ fontSize: 10, opacity: 0.8, marginTop: 1 }}>Atualizado: {formatLastUpdate(lastUpdate)}</p>
              )}
            </div>
            <button
              onClick={() => navigate("/")}
              className="ml-auto p-2 rounded hover:bg-white/10 transition-colors"
              title="Voltar ao Início"
            >
              <Home className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="flex flex-col items-center justify-center" style={{ minHeight: "calc(100vh - 56px)" }}>
          <p style={{ fontSize: 15, fontWeight: 600, color: theme.textSecondary, marginBottom: 32 }}>
            Selecione o tipo de dashboard
          </p>
          <div style={{ display: "flex", gap: 24 }}>
            {[
              { key: "PRESENCIAL" as TipoDashboard, label: "Presencial - Ativos", icon: Building2, color: COLOR_PRIMARY },
              { key: "VIRTUAL" as TipoDashboard, label: "Virtual - Ativos", icon: Wifi, color: "#8b5cf6" },
            ].map(({ key, label, icon: Icon, color }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTipo(key)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                  padding: "32px 48px",
                  borderRadius: 16,
                  border: `1.5px solid ${theme.cardBorder}`,
                  background: theme.cardBg,
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = color;
                  e.currentTarget.style.boxShadow = `0 4px 20px ${color}22`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = theme.cardBorder;
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <Icon style={{ width: 40, height: 40, color }} />
                <span style={{ fontSize: 16, fontWeight: 700, color: theme.textPrimary }}>{label}</span>
              </button>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // ── Main dashboard ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ background: theme.surfaceBg }}>
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 bg-accent text-accent-foreground shadow-md print:hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <BarChart3 className="h-5 w-5" />
          <div>
            <h1 className="text-lg font-bold leading-tight">Dashboard Acadêmico</h1>
            {lastUpdate && (
              <p style={{ fontSize: 10, opacity: 0.8, marginTop: 1 }}>Atualizado: {formatLastUpdate(lastUpdate)}</p>
            )}
          </div>

          <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
            {/* Tipo switcher */}
            <div
              style={{
                display: "inline-flex",
                border: "1px solid rgba(255,255,255,0.25)",
                borderRadius: 8,
                overflow: "hidden",
              }}
            >
              {[
                { key: "PRESENCIAL" as TipoDashboard, label: "Presencial" },
                { key: "VIRTUAL" as TipoDashboard, label: "Virtual" },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTipo(key);
                    setFilters({});
                    setCidade1(null);
                    setCidade2(null);
                    setModo1("Todos");
                    setModo2("Todos");
                  }}
                  style={{
                    padding: "4px 16px",
                    fontSize: 12,
                    fontWeight: 600,
                    border: "none",
                    borderRight: key === "PRESENCIAL" ? "1px solid rgba(255,255,255,0.25)" : "none",
                    background: tipo === key ? "rgba(255,255,255,0.2)" : "transparent",
                    color: "#fff",
                    cursor: "pointer",
                    transition: "all 0.15s",
                    opacity: tipo === key ? 1 : 0.65,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={() => navigate("/")}
              className="p-2 rounded hover:bg-white/10 transition-colors"
              title="Voltar ao Início"
            >
              <Home className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-print-page max-w-7xl mx-auto px-4 py-5 space-y-4">
        {/* ── City selectors + Modo toggles ── */}
        <div className="print:hidden" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <DashboardCitySelect
              label="Cidade principal"
              cidades={cidades}
              value={cidade1}
              onChange={(v) => {
                setCidade1(v);
                setFilters({});
                setModo1("Todos");
              }}
              loading={loadingCidades}
            />
            {cidade1 && <ModoToggle value={modo1} onChange={setModo1} primaryColor={COLOR_PRIMARY} />}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <DashboardCitySelect
              label="Comparar com (opcional)"
              cidades={cidades.filter((c) => c !== cidade1)}
              value={cidade2}
              onChange={(v) => {
                setCidade2(v);
                setModo2("Todos");
              }}
              loading={loadingCidades}
              allowClear
            />
            {cidade2 && <ModoToggle value={modo2} onChange={setModo2} primaryColor={COLOR_PRIMARY} />}
          </div>
        </div>

        {/* ── Filters row + export buttons ── */}
        {cidade1 && (
          <div
            className="print:hidden"
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 10,
              flexWrap: "wrap",
              background: theme.cardBg,
              border: `0.5px solid ${theme.cardBorder}`,
              borderRadius: 12,
              padding: "10px 14px",
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <DashboardFilters options={filterOptions} filters={filters} onChange={handleFilterChange} />
            </div>

            <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
              <DashboardExportButtons
                cidade={cidade1}
                filtered={filtered1}
                byTurno={byTurno1}
                total={total1}
                cidade2={cidade2 && comparing ? cidade2 : undefined}
                filtered2={comparing ? filtered2 : undefined}
                byTurno2={comparing ? byTurno2 : undefined}
                total2={comparing ? total2 : undefined}
                filters={filters}
                userName={userName}
                tipo={tipo}
              />
              <DashboardPdfReport
                cidade={cidade1}
                byTurno={byTurno1}
                total={total1}
                filters={filters}
                userName={userName}
                tipo={tipo}
              />
              <CustomReportDialog />
            </div>
          </div>
        )}

        {/* ── Empty states ── */}
        {!cidade1 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3" style={{ color: theme.textSubtle }}>
            <BarChart3 className="h-16 w-16 opacity-30" />
            <p style={{ fontSize: 13, fontWeight: 500 }}>Selecione uma sede para visualizar os dados</p>
          </div>
        ) : loading1 || (cidade2 && loading2) ? (
          <div className="text-center py-10" style={{ color: theme.textSubtle, fontSize: 13 }}>
            Carregando dados...
          </div>
        ) : filtered1.length === 0 ? (
          <div className="text-center py-10" style={{ color: theme.textSubtle, fontSize: 13 }}>
            Nenhum dado encontrado.
          </div>
        ) : // ── Comparison mode ──────────────────────────────────────────────────
        comparing ? (
          <div className="dashboard-print-results dashboard-print-compare space-y-4">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <DashboardTotalCard cidade={cidade1} total={total1} color={COLOR_CITY1} />
              <DashboardTotalCard cidade={cidade2!} total={total2} color={COLOR_CITY2} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <DashboardMetricCards byTurno={byTurno1} total={total1} color={COLOR_CITY1} cidade={cidade1} />
              <DashboardMetricCards byTurno={byTurno2} total={total2} color={COLOR_CITY2} cidade={cidade2!} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <DashboardRanking byTurno={byTurno1} color={COLOR_CITY1} cidade={cidade1} />
              <DashboardRanking byTurno={byTurno2} color={COLOR_CITY2} cidade={cidade2!} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <DashboardBarChart byTurno={byTurno1} cidade={cidade1} color={COLOR_CITY1} />
              <DashboardBarChart byTurno={byTurno2} cidade={cidade2!} color={COLOR_CITY2} />
            </div>
          </div>
        ) : (
          // ── Single city mode ─────────────────────────────────────────────────
          <div
            className="dashboard-print-results dashboard-print-single"
            style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16 }}
          >
            {/* Left column: total + ranking */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Total card — accent top border */}
              <div
                style={{
                  background: theme.cardBg,
                  border: `0.5px solid ${theme.cardBorder}`,
                  borderTop: `2.5px solid ${COLOR_CITY1}`,
                  borderRadius: 12,
                  padding: "16px 20px",
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: theme.textMuted,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: 6,
                  }}
                >
                  {cidade1}
                </div>
                <DashboardTotalCard cidade={cidade1} total={total1} color={COLOR_CITY1} />
              </div>

              {/* Ranking card */}
              <div
                style={{
                  background: theme.cardBg,
                  border: `0.5px solid ${theme.cardBorder}`,
                  borderRadius: 12,
                  padding: "16px 20px",
                  flex: 1,
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: theme.textMuted,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: 12,
                  }}
                >
                  Ranking por turno
                </div>
                <DashboardRanking byTurno={byTurno1} color={COLOR_CITY1} />
              </div>
            </div>

            {/* Right column: room cards + metric cards + chart */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Room cards (presencial only) */}
              {tipo === "PRESENCIAL" && !loadingRoom && roomData && (
                <RoomCountCards roomData={roomData} selectedTurnos={filters.turno ?? []} primaryColor={COLOR_PRIMARY} />
              )}

              {/* Metric cards (maior/menor turno) */}
              <div
                style={{
                  background: theme.cardBg,
                  border: `0.5px solid ${theme.cardBorder}`,
                  borderRadius: 12,
                  padding: "16px 20px",
                }}
              >
                <DashboardMetricCards byTurno={byTurno1} total={total1} color={COLOR_CITY1} cidade={cidade1} />
              </div>

              {/* Bar chart */}
              <div
                style={{
                  background: theme.cardBg,
                  border: `0.5px solid ${theme.cardBorder}`,
                  borderRadius: 12,
                  padding: "16px 20px",
                }}
              >
                {/* Chart header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: theme.textPrimary }}>
                      Enturmados por turno — {cidade1}
                    </div>
                    <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>
                      escala logarítmica · diferenças visíveis entre todos os turnos
                    </div>
                  </div>
                </div>
                <DashboardBarChart byTurno={byTurno1} cidade={cidade1} color={COLOR_CITY1} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
