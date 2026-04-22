import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { BarChart3, Calendar, LayoutGrid, Map, MessageSquare, Search, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useUnits } from "@/hooks/useUnits";
import { supabase } from "@/integrations/supabase/client";

const NAME_STORAGE_PREFIX = "avp_user_name_";
const RECENT_UNITS_KEY = "avp_recent_units";

type RecentUnit = {
  id: string;
  cidade: string;
  estado: string;
  visitedAt: string;
};

type RecentUpdate = {
  id: string;
  cidade: string;
  campo_alterado: string;
  created_at: string;
};

type CityUpdateGroup = {
  cidade: string;
  latestDate: string;
  changes: string[];
};

const stateRegions: Record<string, string> = {
  AC: "Norte",
  AP: "Norte",
  AM: "Norte",
  PA: "Norte",
  RO: "Norte",
  RR: "Norte",
  TO: "Norte",
  AL: "Nordeste",
  BA: "Nordeste",
  CE: "Nordeste",
  MA: "Nordeste",
  PB: "Nordeste",
  PE: "Nordeste",
  PI: "Nordeste",
  RN: "Nordeste",
  SE: "Nordeste",
  DF: "Centro-Oeste",
  GO: "Centro-Oeste",
  MT: "Centro-Oeste",
  MS: "Centro-Oeste",
  ES: "Sudeste",
  MG: "Sudeste",
  RJ: "Sudeste",
  SP: "Sudeste",
  PR: "Sul",
  RS: "Sul",
  SC: "Sul",
};

const navItems = [
  {
    title: "Pesquisa de Unidades",
    description: "Busque e visualize informações detalhadas das unidades",
    icon: Search,
    path: "/pesquisa",
    iconClass: "bg-home-blue-soft text-avp-blue",
  },
  {
    title: "Mapa do Brasil",
    description: "Veja a distribuição geográfica das unidades no mapa",
    icon: Map,
    path: "/mapa",
    iconClass: "bg-home-orange-soft text-home-orange-strong",
  },
  {
    title: "Dashboard",
    description: "Análise de dados acadêmicos e indicadores de desempenho",
    icon: BarChart3,
    path: "/dashboard",
    iconClass: "bg-home-purple-soft text-home-purple-strong",
  },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Bom dia";
  if (hour >= 12 && hour < 18) return "Boa tarde";
  return "Boa noite";
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "15/04 · 17:33";
  const date = new Date(value);
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(date)
    .replace(",", " ·");
};

const formatTopbarDateTime = (value?: string | null) => {
  if (!value) return "15/04/2026 · 17:33";
  const date = new Date(value);
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(date)
    .replace(",", " ·");
};

const formatBrasiliaNow = () => {
  const now = new Date();
  return now
    .toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(",", " ·");
};

const getStoredName = (email: string | null) => {
  if (!email) return "Vinicius";
  const key = NAME_STORAGE_PREFIX + email.toLowerCase().trim();
  return localStorage.getItem(key)?.trim() || "Vinicius";
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : `${parts[0]?.[0] || "V"}N`;
  return initials.toUpperCase();
};

const readRecentUnits = (): RecentUnit[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_UNITS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
};

const HomePage = () => {
  const navigate = useNavigate();
  const { email } = useAuth();
  const { data: units = [] } = useUnits();
  const userName = getStoredName(email);
  const recentUnits = readRecentUnits();
  const [currentDateTime, setCurrentDateTime] = useState(formatBrasiliaNow);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentDateTime(formatBrasiliaNow());
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  const { data: updates = [] } = useQuery({
    queryKey: ["home-recent-updates"],
    queryFn: async (): Promise<RecentUpdate[]> => {
      const { data, error } = await supabase
        .from("unit_changes")
        .select("id,cidade,campo_alterado,created_at")
        .order("created_at", { ascending: false })
        .limit(30);

      if (error) throw new Error(error.message);
      return data || [];
    },
  });

  const states = new Set(units.map((unit) => unit.estado).filter(Boolean));
  const cities = new Set(units.map((unit) => unit.cidade).filter(Boolean));
  const regions = new Set([...states].map((state) => stateRegions[state]).filter(Boolean));
  const latestUpdate = updates[0]?.created_at;
  const updateGroups = updates.reduce<CityUpdateGroup[]>((groups, update) => {
    const group = groups.find((item) => item.cidade === update.cidade);
    if (group) {
      if (!group.changes.includes(update.campo_alterado)) {
        group.changes.push(update.campo_alterado);
      }
      return groups;
    }

    if (groups.length < 5) {
      groups.push({
        cidade: update.cidade,
        latestDate: update.created_at,
        changes: [update.campo_alterado],
      });
    }

    return groups;
  }, []);

  const metrics = [
    { value: units.length || 197, label: "Unidades ativas" },
    { value: cities.size || 197, label: "Cidades cobertas" },
    { value: states.size || 26, label: "Estados" },
    { value: regions.size || 5, label: "Regiões" },
  ];

  return (
    <div className="min-h-screen bg-home-surface text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-avp-blue text-primary-foreground">
              <LayoutGrid className="h-[18px] w-[18px]" />
            </div>
            <span className="text-[15px] font-medium">Grupo AVP</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-[12px] text-muted-foreground sm:flex">
              <span className="h-2 w-2 rounded-full bg-home-green-strong" />
              Atualizado {formatTopbarDateTime(latestUpdate)}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-home-blue-soft text-[12px] font-medium text-home-blue-badge">
                {getInitials(userName)}
              </div>
              <span className="hidden text-[13px] font-medium sm:inline">{userName}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <section className="mb-6">
          <p className="mb-2 text-[11px] font-medium uppercase text-muted-foreground">Painel de controle</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-[22px] font-medium">{getGreeting()}, {userName}. Seja bem vindo(a)!.</h1>
            <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-card px-[14px] py-2 text-[13px]" style={{ color: "hsl(var(--home-date-foreground))" }}>
              <Calendar className="h-4 w-4 text-muted-foreground" />
              {currentDateTime}
            </div>
          </div>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Selecione uma opção para continuar ou confira o resumo abaixo.
          </p>
        </section>

        <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-[10px] border border-border bg-card px-[14px] py-3">
              <p className="text-[22px] font-medium leading-tight">{metric.value}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{metric.label}</p>
            </div>
          ))}
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-3">
          {navItems.map(({ title, description, icon: Icon, path, iconClass }) => (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              className="group flex min-h-[168px] flex-col rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-avp-blue hover:bg-home-blue-soft/35"
            >
              <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-[15px] font-medium">{title}</h2>
              <p className="mt-1 text-[12.5px] leading-5 text-muted-foreground">{description}</p>
              <ArrowRight className="mt-auto h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-avp-blue" />
            </button>
          ))}
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-[10px] border border-border bg-card p-4">
            <p className="mb-2 text-[11px] font-medium uppercase text-muted-foreground">Visitados recentemente</p>
            <div>
              {(recentUnits.length ? recentUnits : units.slice(0, 5).map((unit) => ({ ...unit, visitedAt: "" }))).map((unit) => (
                <button
                  key={`${unit.id}-${unit.cidade}`}
                  type="button"
                  onClick={() => navigate(`/unidade/${unit.id}`)}
                  className="flex w-full items-center justify-between gap-3 border-b border-home-border-light py-2.5 text-left last:border-0 hover:text-avp-blue"
                >
                  <span className="text-[13px] font-medium">{unit.cidade}</span>
                  <span className="rounded bg-home-blue-soft px-2 py-0.5 text-[11px] font-medium text-home-blue-badge">
                    {unit.estado}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[10px] border border-border bg-card p-4">
            <p className="mb-2 text-[11px] font-medium uppercase text-muted-foreground">Últimas atualizações</p>
            <div>
              {updateGroups.map((update) => (
                <div key={update.cidade} className="flex items-start justify-between gap-3 border-b border-home-border-light py-2.5 last:border-0">
                  <div>
                    <p className="text-[13px] font-medium">{update.cidade}</p>
                    <p className="text-[11px] text-muted-foreground">{formatDateTime(update.latestDate)}</p>
                  </div>
                  <div className="flex max-w-[60%] flex-wrap justify-end gap-1.5">
                    {update.changes.map((change) => (
                      <span key={change} className="rounded bg-neutral-badge px-2 py-0.5 text-[11px] font-medium text-neutral-badge-foreground">
                        {change}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {!updateGroups.length && (
                <p className="py-4 text-[13px] text-muted-foreground">Nenhuma atualização recente encontrada.</p>
              )}
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={() => navigate("/feedbacks")}
          className="group flex w-full items-center justify-between rounded-[10px] border border-border bg-card px-4 py-3 text-left transition-colors hover:bg-secondary"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-home-green-soft text-home-green-strong">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[14px] font-medium">Feedbacks e melhorias</h2>
              <p className="text-[12.5px] text-muted-foreground">Envie sugestões, ideias de novas funções ou elogios</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
        </button>
      </main>
    </div>
  );
};

export default HomePage;
