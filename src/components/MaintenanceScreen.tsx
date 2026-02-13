import { Construction } from "lucide-react";

interface MaintenanceScreenProps {
  message: string;
}

export const MaintenanceScreen = ({ message }: MaintenanceScreenProps) => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center max-w-md space-y-6">
        <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
          <Construction className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Em Manutenção</h1>
        <p className="text-muted-foreground text-lg">{message}</p>
      </div>
    </div>
  );
};
