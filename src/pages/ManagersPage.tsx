import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, MapPin, MessageCircle, Phone, UserRound } from "lucide-react";
import { useUnits, type Unit } from "@/hooks/useUnits";

interface Manager {
  nome: string;
  telefone: string;
  email: string;
  cidades: { id: string; cidade: string; estado: string }[];
}

const onlyDigits = (v: string) => v.replace(/\D/g, "");

const buildWhatsappLink = (telefone: string) => {
  const digits = onlyDigits(telefone);
  if (!digits) return null;
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${withCountry}`;
};

const ManagersPage = () => {
  const navigate = useNavigate();
  const { data: units, isLoading } = useUnits();
  const [selected, setSelected] = useState<string | null>(null);

  const managers = useMemo<Manager[]>(() => {
    const map = new Map<string, Manager>();
    (units || []).forEach((u: Unit) => {
      const nome = u.gerente.nome?.trim();
      if (!nome) return;
      const key = nome.toLowerCase();
      const current = map.get(key);
      if (current) {
        current.telefone = current.telefone || u.gerente.telefone;
        current.email = current.email || u.gerente.email;
        current.cidades.push({ id: u.id, cidade: u.cidade, estado: u.estado });
      } else {
        map.set(key, {
          nome,
          telefone: u.gerente.telefone || "",
          email: u.gerente.email || "",
          cidades: [{ id: u.id, cidade: u.cidade, estado: u.estado }],
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [units]);

  const current = managers.find((m) => m.nome.toLowerCase() === selected);
  const whatsapp = current ? buildWhatsappLink(current.telefone) : null;

  return (
    <div className="min-h-screen bg-home-surface text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-6 py-3">
          <button
            type="button"
            onClick={() => (selected ? setSelected(null) : navigate("/"))}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </button>
          <h1 className="text-[15px] font-medium">Gerentes</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {isLoading && <p className="text-sm text-muted-foreground">Carregando gerentes...</p>}

        {!isLoading && !current && (
          <>
            <p className="mb-4 text-[13px] text-muted-foreground">
              Selecione um gerente para ver contato e cidades vinculadas.
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {managers.map((m) => (
                <button
                  key={m.nome}
                  type="button"
                  onClick={() => setSelected(m.nome.toLowerCase())}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-avp-blue hover:bg-home-blue-soft/35"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-home-blue-soft text-avp-blue">
                    <UserRound className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-medium">{m.nome}</span>
                    <span className="block text-[12px] text-muted-foreground">
                      {m.cidades.length} {m.cidades.length === 1 ? "cidade" : "cidades"}
                    </span>
                  </span>
                </button>
              ))}
              {managers.length === 0 && (
                <p className="text-sm text-muted-foreground">Nenhum gerente cadastrado.</p>
              )}
            </div>
          </>
        )}

        {current && (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue">
                  <UserRound className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-[17px] font-medium">{current.nome}</h2>
                  <p className="text-[12.5px] text-muted-foreground">Gerente de unidade</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {whatsapp && (
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-lg bg-home-green-soft px-3 py-2 text-[13px] font-medium text-home-green-strong transition-opacity hover:opacity-85"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                )}
                {current.telefone && (
                  <a
                    href={`tel:${onlyDigits(current.telefone)}`}
                    className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    <Phone className="h-4 w-4" />
                    {current.telefone}
                  </a>
                )}
                {current.email && (
                  <a
                    href={`mailto:${current.email}`}
                    className="flex items-center gap-2 rounded-lg bg-home-blue-soft px-3 py-2 text-[13px] font-medium text-avp-blue transition-opacity hover:opacity-85"
                  >
                    <Mail className="h-4 w-4" />
                    {current.email}
                  </a>
                )}
                {!current.telefone && !current.email && (
                  <p className="text-[13px] text-muted-foreground">Sem contato cadastrado.</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-3 text-[14px] font-medium">
                Cidades vinculadas ({current.cidades.length})
              </h3>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {current.cidades
                  .sort((a, b) => a.cidade.localeCompare(b.cidade, "pt-BR"))
                  .map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => navigate(`/unidade/${c.id}`)}
                      className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-left text-[13px] transition-colors hover:border-avp-blue hover:bg-home-blue-soft/35"
                    >
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="truncate">
                        {c.cidade} - {c.estado}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ManagersPage;
