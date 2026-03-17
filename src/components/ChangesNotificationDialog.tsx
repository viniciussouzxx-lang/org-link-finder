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

export const ChangesNotificationDialog = () => {
  const [open, setOpen] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const lastSeen = localStorage.getItem(LAST_SEEN_KEY);
  const alreadySeenToday = lastSeen === today;

  const { data: changes = [] } = useQuery({
    queryKey: ["unit-changes-today"],
    queryFn: async () => {
      // Get changes from the last 24 hours
      const since = new Date();
      since.setHours(since.getHours() - 24);

      const { data } = await supabase
        .from("unit_changes")
        .select("*")
        .gte("created_at", since.toISOString())
        .order("created_at", { ascending: false });

      return (data as UnitChange[]) ?? [];
    },
    enabled: !alreadySeenToday,
  });

  useEffect(() => {
    if (!alreadySeenToday && changes.length > 0) {
      setOpen(true);
    }
  }, [changes, alreadySeenToday]);

  const handleClose = () => {
    localStorage.setItem(LAST_SEEN_KEY, today);
    setOpen(false);
  };

  // Group changes by cidade
  const grouped = changes.reduce<Record<string, UnitChange[]>>((acc, c) => {
    if (!acc[c.cidade]) acc[c.cidade] = [];
    acc[c.cidade].push(c);
    return acc;
  }, {});

  if (changes.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Alterações Recentes
          </DialogTitle>
          <DialogDescription>
            As seguintes alterações foram feitas nas unidades:
          </DialogDescription>
        </DialogHeader>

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

        <Button onClick={handleClose} className="w-full mt-2">
          Entendido
        </Button>
      </DialogContent>
    </Dialog>
  );
};
