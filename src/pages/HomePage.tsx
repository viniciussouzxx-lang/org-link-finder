import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, LayoutGrid, Map, MessageSquare, Search, ArrowRight, Shield, Calendar, LogOut, Download, Camera, Users, DoorOpen, FolderDown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { CustomizeThemeDialog } from "@/components/CustomizeThemeDialog";
import { ExportUnitsDialog } from "@/components/ExportUnitsDialog";
import { ConferenciaSalasDialog } from "@/components/conferencia/ConferenciaSalasDialog";
import { DocumentosUnidadesDialog } from "@/components/DocumentosUnidadesDialog";
import { isAdminEmail } from "@/lib/admins";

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
  {
    title: "Calendário",
    description: "Calendário escolar 2026.2 com turmas, feriados e entradas",
    icon: Calendar,
    path: "/calendario",
    iconClass: "bg-home-green-soft text-home-green-strong",
  },
  {
    title: "Gerentes",
    description: "Contatos dos gerentes e as cidades vinculadas a cada um",
    icon: Users,
    path: "/gerentes",
    iconClass: "bg-home-blue-soft text-avp-blue",
  },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Bom dia";
  if (hour >= 12 && hour < 18) return "Boa tarde";
  return "Boa noite";
};

const getStoredName = (email: string | null) => {
  if (!email) return null;
  const key = NAME_STORAGE_PREFIX + email.toLowerCase().trim();
  return localStorage.getItem(key)?.trim() || null;
};

const saveName = (email: string | null, name: string) => {
  if (!email) return;
  const key = NAME_STORAGE_PREFIX + email.toLowerCase().trim();
  localStorage.setItem(key, name.trim());
};

const AVATAR_STORAGE_PREFIX = "avp_user_avatar_";

const getStoredAvatar = (email: string | null) => {
  if (!email) return null;
  return localStorage.getItem(AVATAR_STORAGE_PREFIX + email.toLowerCase().trim());
};

const saveAvatar = (email: string | null, dataUrl: string | null) => {
  if (!email) return;
  const key = AVATAR_STORAGE_PREFIX + email.toLowerCase().trim();
  if (dataUrl) localStorage.setItem(key, dataUrl);
  else localStorage.removeItem(key);
};

const resizeImage = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("no ctx"));
        const min = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : `${parts[0]?.[0] || "V"}`;
  return initials.toUpperCase();
};

const HomePage = () => {
  const navigate = useNavigate();
  const { email, signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const [userName, setUserName] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const [conferenciaOpen, setConferenciaOpen] = useState(false);
  const [documentosOpen, setDocumentosOpen] = useState(false);
  const isEffectiveAdmin = isAdmin || isAdminEmail(email);
  const [avatar, setAvatar] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = getStoredName(email);
    if (stored) {
      setUserName(stored);
    } else {
      setShowModal(true);
    }
    setAvatar(getStoredAvatar(email));
  }, [email]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await resizeImage(file);
      saveAvatar(email, dataUrl);
      setAvatar(dataUrl);
    } catch {
      /* ignore */
    }
  };

  const handleRemoveAvatar = () => {
    saveAvatar(email, null);
    setAvatar(null);
  };


  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    saveName(email, trimmed);
    setUserName(trimmed);
    setShowModal(false);
  };

  const displayName = userName || "...";

  return (
    <>
      <ExportUnitsDialog open={exportOpen} onOpenChange={setExportOpen} />
      <ConferenciaSalasDialog open={conferenciaOpen} onOpenChange={setConferenciaOpen} />
      <DocumentosUnidadesDialog open={documentosOpen} onOpenChange={setDocumentosOpen} />
      <div className="min-h-screen bg-home-surface text-foreground">
      {/* Modal de boas-vindas */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-card border border-border p-6 shadow-xl">
            <h2 className="text-lg font-semibold mb-1">Bem-vindo(a)!</h2>
            <p className="text-sm text-muted-foreground mb-4">Como podemos te chamar?</p>
            <input
              type="text"
              placeholder="Seu nome"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
              className="w-full h-11 rounded-lg border border-border bg-background px-3 text-sm mb-4 outline-none focus:ring-2 focus:ring-avp-blue"
              autoFocus
            />
            <button
              type="button"
              onClick={handleSaveName}
              disabled={!nameInput.trim()}
              className="w-full h-11 rounded-lg bg-avp-blue text-white text-sm font-semibold disabled:opacity-50"
            >
              Continuar
            </button>
          </div>
        </div>
      )}

      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-avp-blue text-primary-foreground">
              <LayoutGrid className="h-[18px] w-[18px]" />
            </div>
            <span className="text-[15px] font-medium">Grupo AVP</span>
          </div>

          <div className="flex items-center gap-3">
            <CustomizeThemeDialog />
            {isEffectiveAdmin && (
              <button
                type="button"
                onClick={() => setConferenciaOpen(true)}
                className="hidden sm:flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted hover:border-avp-blue"
                title="Conferência de Salas (Apenas Administradores)"
              >
                <DoorOpen className="h-4 w-4 text-avp-blue" />
                <span>Conferência de Salas</span>
              </button>
            )}
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onContextMenu={(e) => {
                  if (avatar) {
                    e.preventDefault();
                    handleRemoveAvatar();
                  }
                }}
                title={avatar ? "Alterar foto (clique direito para remover)" : "Inserir foto"}
                className="group relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-home-blue-soft text-[12px] font-medium text-home-blue-badge ring-offset-background transition hover:ring-2 hover:ring-avp-blue"
              >
                {avatar ? (
                  <img src={avatar} alt="Foto do perfil" className="h-full w-full object-cover" />
                ) : (
                  getInitials(displayName)
                )}
                <span className="absolute inset-0 hidden items-center justify-center bg-black/50 text-white group-hover:flex">
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </button>
              <span className="hidden text-[13px] font-medium sm:inline">{displayName}</span>
            </div>

            <button
              onClick={signOut}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Sair"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <section className="mb-6">
          <p className="mb-2 text-[11px] font-medium uppercase text-muted-foreground">Painel de controle</p>
          <div>
            <h1 className="text-[22px] font-medium">
              {getGreeting()}, {displayName}. Seja bem vindo(a)!
            </h1>
          </div>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Selecione uma opção para continuar.
          </p>
        </section>

        <section className="mx-auto mb-6 grid max-w-5xl gap-4.5 sm:grid-cols-2 lg:grid-cols-3">
          {navItems.map(({ title, description, icon: Icon, path, iconClass }) => (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              className="group relative flex min-h-[175px] flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 text-left transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 hover:shadow-primary/5 cursor-pointer overflow-hidden"
            >
              <div>
                <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl shadow-2xs transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-1 ${iconClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-[15px] font-semibold text-foreground tracking-tight">{title}</h2>
                <p className="mt-1 text-[12.5px] leading-5 text-muted-foreground">{description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
                <span>Acessar</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
              </div>
            </button>
          ))}

          {/* Documentos */}
          <button
            type="button"
            onClick={() => setDocumentosOpen(true)}
            className="group relative flex min-h-[175px] flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 text-left transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 hover:shadow-primary/5 cursor-pointer overflow-hidden"
          >
            <div>
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue shadow-2xs transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-1">
                <FolderDown className="h-5 w-5" />
              </div>
              <h2 className="text-[15px] font-semibold text-foreground tracking-tight">Documentos</h2>
              <p className="mt-1 text-[12.5px] leading-5 text-muted-foreground">
                Acesse e baixe documentos oficiais das unidades separados por cidade
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
              <span>Acessar</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
            </div>
          </button>

          {/* Download Excel */}
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="group relative flex min-h-[175px] flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 text-left transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 hover:shadow-primary/5 cursor-pointer overflow-hidden"
          >
            <div>
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-home-orange-soft text-home-orange-strong shadow-2xs transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-1">
                <Download className="h-5 w-5" />
              </div>
              <h2 className="text-[15px] font-semibold text-foreground tracking-tight">Download Excel</h2>
              <p className="mt-1 text-[12.5px] leading-5 text-muted-foreground">
                Exporte as unidades selecionadas para planilha Excel
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
              <span>Acessar</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
            </div>
          </button>

          {/* Conferência de Salas (Admin) */}
          {isEffectiveAdmin && (
            <button
              type="button"
              onClick={() => setConferenciaOpen(true)}
              className="group relative flex min-h-[175px] flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 text-left transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 hover:shadow-primary/5 cursor-pointer overflow-hidden"
            >
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue shadow-2xs transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-1">
                  <DoorOpen className="h-5 w-5" />
                </div>
                <h2 className="text-[15px] font-semibold text-foreground tracking-tight">Conferência de Salas</h2>
                <p className="mt-1 text-[12.5px] leading-5 text-muted-foreground">
                  Importe planilha de salas, analise por turno e visualize alertas de subutilização
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
                <span>Acessar</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
              </div>
            </button>
          )}

          {/* Painel Administrativo (Admin) */}
          {isEffectiveAdmin && (
            <button
              type="button"
              onClick={() => navigate("/admin")}
              className="group relative flex min-h-[175px] flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 text-left transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 hover:shadow-primary/5 cursor-pointer overflow-hidden"
            >
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-home-orange-soft text-home-orange-strong shadow-2xs transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-1">
                  <Shield className="h-5 w-5" />
                </div>
                <h2 className="text-[15px] font-semibold text-foreground tracking-tight">Painel Administrativo</h2>
                <p className="mt-1 text-[12.5px] leading-5 text-muted-foreground">
                  Gerencie domínios, administradores, manutenção e importações
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
                <span>Acessar</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
              </div>
            </button>
          )}
        </section>

        {/* Feedbacks e melhorias card */}
        <button
          type="button"
          onClick={() => navigate("/feedbacks")}
          className="group flex w-full items-center justify-between rounded-2xl border border-border/80 bg-card px-5 py-4 text-left transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:border-primary/40 cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-home-green-soft text-home-green-strong shadow-2xs transition-transform duration-300 ease-out group-hover:scale-110">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[14.5px] font-semibold text-foreground">Feedbacks e melhorias</h2>
              <p className="text-[12.5px] text-muted-foreground">Envie sugestões, ideias de novas funções ou elogios</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors group-hover:text-primary">
            <span className="hidden sm:inline">Enviar sugestão</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
          </div>
        </button>
      </main>
    </div>
    </>
  );
};

export default HomePage;
