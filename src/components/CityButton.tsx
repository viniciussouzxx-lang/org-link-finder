import { Unit } from "@/data/units";
import { MapPin } from "lucide-react";

interface CityButtonProps {
  unit: Unit;
  onClick: () => void;
}

export const CityButton = ({ unit, onClick }: CityButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="group relative w-full p-4 rounded-xl bg-card border border-border shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all duration-300 text-left overflow-hidden"
    >
      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
              {unit.cidade}
            </h3>
            <p className="text-xs text-muted-foreground">
              {unit.codigo} • {unit.universidade}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 text-xs font-medium rounded-md bg-muted text-muted-foreground">
            {unit.estado}
          </span>
          <svg
            className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>
    </button>
  );
};
