import { useEffect, useState } from "react";
import { Palette, RotateCcw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUserTheme } from "@/hooks/useUserTheme";
import { FONT_OPTIONS, applyTheme, type ThemePrefs } from "@/lib/themeManager";

const PRESET_COLORS = [
  "#185FA5", // azul AVP
  "#6D28D9", // violeta
  "#0F766E", // teal
  "#DC2626", // vermelho
  "#EA580C", // laranja AVP
  "#16A34A", // verde
  "#DB2777", // rosa
  "#0EA5E9", // azul claro
  "#7C3AED", // roxo
  "#1F2937", // grafite
];

export function CustomizeThemeDialog() {
  const { prefs, save, reset } = useUserTheme();
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState<string>(prefs?.accentHex ?? "#185FA5");
  const [font, setFont] = useState<string>(prefs?.fontFamily ?? FONT_OPTIONS[0].value);

  useEffect(() => {
    if (open) {
      setColor(prefs?.accentHex ?? "#185FA5");
      setFont(prefs?.fontFamily ?? FONT_OPTIONS[0].value);
    }
  }, [open, prefs]);

  // Live preview while dialog is open
  useEffect(() => {
    if (!open) return;
    applyTheme({ accentHex: color, fontFamily: font });
  }, [open, color, font]);

  // Revert preview if closed without saving
  useEffect(() => {
    if (!open) applyTheme(prefs);
  }, [open, prefs]);

  const handleSave = () => {
    const next: ThemePrefs = { accentHex: color, fontFamily: font };
    save(next);
    setOpen(false);
  };

  const handleReset = () => {
    reset();
    setColor("#185FA5");
    setFont(FONT_OPTIONS[0].value);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Personalizar"
        >
          <Palette className="h-4 w-4" />
          <span className="hidden sm:inline">Personalizar</span>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Personalizar acesso</DialogTitle>
          <DialogDescription>
            Escolha a cor e a fonte preferidas. As preferências ficam salvas no seu acesso.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label>Cor principal</Label>
            <div className="grid grid-cols-10 gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                    color.toLowerCase() === c.toLowerCase()
                      ? "border-foreground ring-2 ring-offset-2 ring-foreground/40"
                      : "border-border"
                  }`}
                  style={{ background: c }}
                  aria-label={c}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-border bg-background"
              />
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                placeholder="#185FA5"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Fonte</Label>
            <Select value={font} onValueChange={setFont}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map((f) => (
                  <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground" style={{ fontFamily: font }}>
              Pré-visualização: O rato roeu a roupa do rei de Roma.
            </p>
          </div>
        </div>

        <div className="flex justify-between gap-2 pt-2">
          <Button variant="ghost" onClick={handleReset} className="gap-1.5">
            <RotateCcw className="h-4 w-4" />
            Restaurar padrão
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>Salvar</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
