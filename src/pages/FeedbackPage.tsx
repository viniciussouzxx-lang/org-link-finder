import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MessageSquarePlus, Send, Inbox } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

const NAME_STORAGE_PREFIX = "avp_user_name_";

interface Feedback {
  id: string;
  email: string;
  nome: string | null;
  tipo: string;
  mensagem: string;
  created_at: string;
}

const FeedbackPage = () => {
  const navigate = useNavigate();
  const { email } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();

  const [tipo, setTipo] = useState<"sugestao" | "elogio">("sugestao");
  const [mensagem, setMensagem] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const userName = email
    ? localStorage.getItem(NAME_STORAGE_PREFIX + email.toLowerCase().trim()) || ""
    : "";

  const loadFeedbacks = async () => {
    setLoadingList(true);
    const { data, error } = await supabase
      .from("feedbacks")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setFeedbacks(data as Feedback[]);
    setLoadingList(false);
  };

  useEffect(() => {
    if (isAdmin) loadFeedbacks();
  }, [isAdmin]);

  const handleSubmit = async () => {
    const trimmed = mensagem.trim();
    if (!trimmed) {
      toast({ title: "Mensagem vazia", description: "Escreva sua mensagem antes de enviar.", variant: "destructive" });
      return;
    }
    if (trimmed.length > 2000) {
      toast({ title: "Mensagem muito longa", description: "Máximo de 2000 caracteres.", variant: "destructive" });
      return;
    }
    if (!email) return;

    setSubmitting(true);
    const { error } = await supabase.from("feedbacks").insert({
      email: email.toLowerCase().trim(),
      nome: userName || null,
      tipo,
      mensagem: trimmed,
    });
    setSubmitting(false);

    if (error) {
      toast({ title: "Erro ao enviar", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Obrigado!", description: "Seu feedback foi enviado com sucesso." });
    setMensagem("");
    setTipo("sugestao");
    if (isAdmin) loadFeedbacks();
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f7f8fa" }}>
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
        <button
          onClick={() => navigate("/")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "#374151",
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          <ArrowLeft style={{ width: 16, height: 16 }} />
          Voltar
        </button>
        <div style={{ width: 1, height: 20, background: "#e5e7eb" }} />
        <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>
          Feedbacks e melhorias
        </span>
      </header>

      <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px" }}>
        {isAdmin && !adminLoading ? (
          <Tabs defaultValue="enviar" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="enviar">
                <MessageSquarePlus className="w-4 h-4 mr-2" /> Enviar feedback
              </TabsTrigger>
              <TabsTrigger value="ver">
                <Inbox className="w-4 h-4 mr-2" /> Ver mensagens ({feedbacks.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="enviar">
              <FeedbackForm
                tipo={tipo}
                setTipo={setTipo}
                mensagem={mensagem}
                setMensagem={setMensagem}
                onSubmit={handleSubmit}
                submitting={submitting}
              />
            </TabsContent>

            <TabsContent value="ver">
              <FeedbackList feedbacks={feedbacks} loading={loadingList} />
            </TabsContent>
          </Tabs>
        ) : (
          <FeedbackForm
            tipo={tipo}
            setTipo={setTipo}
            mensagem={mensagem}
            setMensagem={setMensagem}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        )}
      </main>
    </div>
  );
};

const FeedbackForm = ({
  tipo,
  setTipo,
  mensagem,
  setMensagem,
  onSubmit,
  submitting,
}: {
  tipo: "sugestao" | "elogio";
  setTipo: (t: "sugestao" | "elogio") => void;
  mensagem: string;
  setMensagem: (m: string) => void;
  onSubmit: () => void;
  submitting: boolean;
}) => (
  <Card className="p-6">
    <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 6 }}>
      Compartilhe sua opinião
    </h2>
    <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 20 }}>
      Suas sugestões e elogios nos ajudam a melhorar continuamente o sistema.
    </p>

    <div style={{ marginBottom: 16 }}>
      <Label className="mb-2 block">Tipo de mensagem</Label>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={() => setTipo("sugestao")}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 8,
            border: tipo === "sugestao" ? "2px solid #2563eb" : "1px solid #e5e7eb",
            background: tipo === "sugestao" ? "#dbeafe" : "#ffffff",
            color: tipo === "sugestao" ? "#1e40af" : "#374151",
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          💡 Sugestão / Melhoria
        </button>
        <button
          type="button"
          onClick={() => setTipo("elogio")}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 8,
            border: tipo === "elogio" ? "2px solid #16a34a" : "1px solid #e5e7eb",
            background: tipo === "elogio" ? "#dcfce7" : "#ffffff",
            color: tipo === "elogio" ? "#15803d" : "#374151",
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          ⭐ Elogio
        </button>
      </div>
    </div>

    <div style={{ marginBottom: 16 }}>
      <Label htmlFor="mensagem" className="mb-2 block">Sua mensagem</Label>
      <Textarea
        id="mensagem"
        placeholder="Descreva sua sugestão, ideia de nova função ou elogio..."
        value={mensagem}
        onChange={(e) => setMensagem(e.target.value)}
        rows={6}
        maxLength={2000}
      />
      <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 4, textAlign: "right" }}>
        {mensagem.length}/2000
      </p>
    </div>

    <Button onClick={onSubmit} disabled={submitting} className="w-full">
      <Send className="w-4 h-4 mr-2" />
      {submitting ? "Enviando..." : "Enviar feedback"}
    </Button>
  </Card>
);

const FeedbackList = ({
  feedbacks,
  loading,
}: {
  feedbacks: Feedback[];
  loading: boolean;
}) => {
  if (loading) {
    return <p style={{ color: "#6b7280", textAlign: "center", padding: 24 }}>Carregando...</p>;
  }
  if (feedbacks.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p style={{ color: "#6b7280" }}>Nenhum feedback recebido ainda.</p>
      </Card>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {feedbacks.map((f) => (
        <Card key={f.id} className="p-4">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "3px 8px",
                  borderRadius: 999,
                  background: f.tipo === "elogio" ? "#dcfce7" : "#dbeafe",
                  color: f.tipo === "elogio" ? "#15803d" : "#1e40af",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {f.tipo === "elogio" ? "⭐ Elogio" : "💡 Sugestão"}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>
                {f.nome || "Sem nome"}
              </span>
              <span style={{ fontSize: 12, color: "#6b7280" }}>({f.email})</span>
            </div>
            <span style={{ fontSize: 11, color: "#9ca3af" }}>
              {new Date(f.created_at).toLocaleString("pt-BR")}
            </span>
          </div>
          <p style={{ fontSize: 13.5, color: "#374151", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
            {f.mensagem}
          </p>
        </Card>
      ))}
    </div>
  );
};

export default FeedbackPage;
