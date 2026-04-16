import { useNavigate } from "react-router-dom";
import { Search, Map, BarChart3, ArrowRight, LayoutGrid } from "lucide-react";

const menuItems = [
  {
    title: "Pesquisa de Unidades",
    description: "Busque e visualize informações detalhadas das unidades",
    icon: Search,
    path: "/pesquisa",
    iconBg: "#dbeafe",
    iconColor: "#2563eb",
  },
  {
    title: "Mapa do Brasil",
    description: "Veja a distribuição geográfica das unidades no mapa",
    icon: Map,
    path: "/mapa",
    iconBg: "#fef3c7",
    iconColor: "#d97706",
  },
  {
    title: "Dashboard",
    description: "Análise de dados acadêmicos e indicadores de desempenho",
    icon: BarChart3,
    path: "/dashboard",
    iconBg: "#ede9fe",
    iconColor: "#7c3aed",
  },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Bom dia";
  if (hour >= 12 && hour < 18) return "Boa tarde";
  return "Boa noite";
};

const HomePage = () => {
  const navigate = useNavigate();
  const greeting = getGreeting();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f7f8fa",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Top navbar */}
      <header
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #e5e7eb",
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: "#2563eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <LayoutGrid style={{ width: 18, height: 18, color: "#ffffff" }} />
        </div>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#111827", letterSpacing: "-0.01em" }}>
          Grupo AVP
        </span>
      </header>

      {/* Main body */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#2563eb",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            Painel de controle
          </p>
          <h1
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: "#111827",
              letterSpacing: "-0.02em",
              marginBottom: 8,
            }}
          >
            {greeting}, seja bem vindo
          </h1>
          <p style={{ fontSize: 14, color: "#6b7280", fontWeight: 500 }}>
            Selecione uma opção para continuar
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 16,
            maxWidth: 840,
            width: "100%",
          }}
        >
          {menuItems.map(({ title, description, icon: Icon, path, iconBg, iconColor }) => (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 16,
                padding: "20px",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                background: "#ffffff",
                cursor: "pointer",
                transition: "transform 0.2s ease, border-color 0.2s ease",
                textAlign: "left",
                width: "100%",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.borderColor = "#2563eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = "#e5e7eb";
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: iconBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon style={{ width: 24, height: 24, color: iconColor }} />
              </div>
              <div style={{ width: "100%" }}>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#111827",
                    display: "block",
                    marginBottom: 4,
                  }}
                >
                  {title}
                </span>
                <span
                  style={{
                    fontSize: 12.5,
                    color: "#6b7280",
                    display: "block",
                    lineHeight: 1.5,
                  }}
                >
                  {description}
                </span>
              </div>
              <ArrowRight
                style={{
                  width: 18,
                  height: 18,
                  color: "#9ca3af",
                  marginTop: 4,
                }}
              />
            </button>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          padding: "20px",
          textAlign: "center",
          fontSize: 11,
          color: "#6b7280",
        }}
      >
        Grupo AVP © 2026
      </footer>
    </div>
  );
};

export default HomePage;
