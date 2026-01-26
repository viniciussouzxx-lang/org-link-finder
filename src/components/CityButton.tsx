import { Unit } from "@/hooks/useUnits";

interface CityButtonProps {
  unit: Unit;
  onClick: () => void;
}

export const CityButton = ({ unit, onClick }: CityButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="w-full py-3 px-4 bg-primary text-primary-foreground font-semibold text-sm uppercase tracking-wide rounded border-2 border-primary hover:bg-accent hover:border-accent hover:text-accent-foreground transition-all duration-200 shadow-sm hover:shadow-md"
    >
      {unit.cidade}
    </button>
  );
};
