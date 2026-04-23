import { useNavigate } from "react-router-dom";
import { BarChart3, LayoutGrid, Map, MessageSquare, Search, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const NAME_STORAGE_PREFIX = "avp_user_name_";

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

const HomePage = () => {
  const navigate = useNavigate();
  const { email } = useAuth();
  const userName = getStoredName(email);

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
          <div>
            <h1 className="text-[22px] font-medium">{getGreeting()}, {userName}. Seja bem vindo(a)!.</h1>
          </div>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Selecione uma opção para continuar ou confira o resumo abaixo.
          </p>
        </section>

        <section className="mx-auto mb-6 grid max-w-5xl gap-4 lg:grid-cols-3">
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
