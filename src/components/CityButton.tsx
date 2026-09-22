import { memo } from "react";
import { Unit } from "@/hooks/useUnits";

interface CityButtonProps {
  unit: Unit;
  onClick: (unitId: string) => void;
}

export const CityButton = memo(({ unit, onClick }: CityButtonProps) => {
  return (
    <button
      type="button"
      onClick={() => onClick(unit.id)}
      className="w-full py-1.5 px-2 bg-primary text-primary-foreground font-medium text-xs uppercase tracking-wide rounded border border-primary hover:bg-accent hover:border-accent hover:text-accent-foreground transition-colors duration-150 transform-gpu active:scale-95"
    >
      {unit.cidade}
    </button>
  );
});

CityButton.displayName = "CityButton";
