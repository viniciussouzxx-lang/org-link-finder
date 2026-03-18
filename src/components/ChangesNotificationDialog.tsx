import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell } from "lucide-react";

const LAST_SEEN_KEY = "avp_changes_last_seen";

interface UnitChange {
  id: string;
  cidade: string;
  campo_alterado: string;
  valor_novo: string | null;
  created_at: string;
}

export const useChangesNotification = () => {
  const [open, setOpen] = useState(false);

  const { data: changes = [], refetch } = useQuery({
    queryKey: ["unit-changes-recent"],
    queryFn: async () => {
      const since = new Date();
      since.setHours(since.getHours() - 24);

      const { data } = await supabase
        .from("unit_changes")
        .select("*")
        .gte("created_at", since.toISOString())
        .order("created_at", { ascending: false });

      return (data as UnitChange[]) ?? [];
    },
  });

  // Listen for realtime inserts on unit_changes
  useEffect(() => {
    const channel = supabase
      .channel("unit-changes-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "unit_changes" },
        () => {
          refetch().then(() => setOpen(true));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  // Auto-open on first login of the day
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const lastSeen = localStorage.getItem(LAST_SEEN_KEY);
    if (lastSeen !== today && changes.length > 0) {
      setOpen(true);
    }
  }, [changes]);

  const openDialog = () => {
    refetch();
    setOpen(true);
  };

  const handleClose = () => {
    const today = new Date().toISOString().slice(0, 10);
    localStorage.setItem(LAST_SEEN_KEY, today);
    setOpen(false);
  };

  return { open, changes, openDialog, handleClose };
};

export const ChangesNotificationDialog = ({
  open,
  changes,
  onClose,
}: {
  open: boolean;
  changes: UnitChange[];
  onClose: () => void;
}) => {
  const grouped = changes.reduce<Record<string, UnitChange[]>>((acc, c) => {
    if (!acc[c.cidade]) acc[c.cidade] = [];
    acc[c.cidade].push(c);
    return acc;
  }, {});

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Alterações Recentes
          </DialogTitle>
          <DialogDescription>
            {changes.length === 0
              ? "Nenhuma alteração nas últimas 24 horas."
              : "As seguintes alterações foram feitas nas unidades:"}
          </DialogDescription>
        </DialogHeader>

        {changes.length > 0 && (
          <ScrollArea className="max-h-[400px] pr-4">
            <div className="space-y-4">
              {Object.entries(grouped)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([cidade, cityChanges]) => (
                  <div key={cidade} className="border border-border rounded-lg p-3">
                    <h3 className="font-semibold text-foreground mb-2">{cidade}</h3>
                    <ul className="space-y-1">
                      {cityChanges.map((change) => (
                        <li key={change.id} className="text-sm text-muted-foreground">
                          <span className="text-accent font-medium">
                            {change.campo_alterado}:
                          </span>{" "}
                          {change.valor_novo}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </ScrollArea>
        )}

        <Button onClick={onClose} className="w-full mt-2">
          Entendido
        </Button>
      </DialogContent>
    </Dialog>
  );
};
