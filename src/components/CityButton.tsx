import { Unit } from "@/hooks/useUnits";

interface CityButtonProps {
  unit: Unit;
  onClick: () => void;
}

export const CityButton = ({ unit, onClick }: CityButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="w-full py-1.5 px-2 bg-primary text-primary-foreground font-medium text-xs uppercase tracking-wide rounded border border-primary hover:bg-accent hover:border-accent hover:text-accent-foreground transition-all duration-200"
    >
      {unit.cidade}
    </button>
  );
};
