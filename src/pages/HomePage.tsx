import { useNavigate } from "react-router-dom";
import { Search, Map, BarChart3 } from "lucide-react";

const menuItems = [
  {
    title: "Pesquisa de Unidades",
    description: "Busque e visualize informações detalhadas das unidades",
    icon: Search,
    path: "/pesquisa",
    color: "#2563eb",
  },
  {
    title: "Mapa do Brasil",
    description: "Veja a distribuição geográfica das unidades no mapa",
    icon: Map,
    path: "/mapa",
    color: "#f97316",
  },
  {
    title: "Dashboard",
    description: "Análise de dados acadêmicos e indicadores de desempenho",
    icon: BarChart3,
    path: "/dashboard",
    color: "#2563eb",
  },
];

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)" }}
    >
      <div style={{ textAlign: "center", marginBottom: 48 }}>
        <h1
          style={{
            fontSize: 32,
            fontWeight: 800,
            color: "#fff",
            letterSpacing: "-0.02em",
            marginBottom: 8,
          }}
        >
          Grupo AVP
        </h1>
        <p style={{ fontSize: 14, color: "#94a3b8", fontWeight: 500 }}>
          Selecione uma opção para continuar
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 20,
          maxWidth: 780,
          width: "100%",
        }}
      >
        {menuItems.map(({ title, description, icon: Icon, path, color }) => (
          <button
            key={path}
            type="button"
            onClick={() => navigate(path)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              padding: "36px 24px",
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.04)",
              backdropFilter: "blur(12px)",
              cursor: "pointer",
              transition: "all 0.25s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.08)";
              e.currentTarget.style.borderColor = color;
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = `0 12px 32px ${color}22`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.04)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: `${color}18`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon style={{ width: 28, height: 28, color }} />
            </div>
            <div style={{ textAlign: "center" }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", display: "block" }}>
                {title}
              </span>
              <span style={{ fontSize: 12, color: "#64748b", marginTop: 4, display: "block", lineHeight: 1.4 }}>
                {description}
              </span>
            </div>
          </button>
        ))}
      </div>

      <p style={{ marginTop: 48, fontSize: 11, color: "#475569" }}>
        Grupo AVP © 2026
      </p>
    </div>
  );
};

export default HomePage;
