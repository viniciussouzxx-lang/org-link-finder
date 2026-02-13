import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { useMaintenanceMode } from "@/hooks/useMaintenanceMode";
import { LoginPage } from "@/pages/LoginPage";
import { MaintenanceScreen } from "@/components/MaintenanceScreen";
import { Building2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();
  const { isAdmin } = useAdmin();
  const { enabled, message, isLoading: maintenanceLoading } = useMaintenanceMode();

  if (isLoading || maintenanceLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse">
          <Building2 className="h-12 w-12 text-primary" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Maintenance mode blocks everyone except admins
  if (enabled && !isAdmin) {
    return <MaintenanceScreen message={message} />;
  }

  return <>{children}</>;
};
