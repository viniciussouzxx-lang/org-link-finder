import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { UserThemeProvider } from "@/hooks/useUserTheme";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import Index from "./pages/Index";
import UnitDetail from "./pages/UnitDetail";
import MapPage from "./pages/MapPage";
import AdminPage from "./pages/AdminPage";
import CoursesPage from "./pages/CoursesPage";
import DisciplinasPage from "./pages/DisciplinasPage";
import DashboardPage from "./pages/DashboardPage";
import ClassCountsPage from "./pages/ClassCountsPage";
import CalendarPage from "./pages/CalendarPage";
import FeedbackPage from "./pages/FeedbackPage";
import ManagersPage from "./pages/ManagersPage";
import DocumentosPage from "./pages/DocumentosPage";
import DocumentosCidadePage from "./pages/DocumentosCidadePage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
  },
});

import { DashboardWelcomeDialog } from "@/components/dashboard/DashboardWelcomeDialog";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";

const RealtimeSync = () => {
  useRealtimeSync();
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <RealtimeSync />
      <DashboardWelcomeDialog />
      <AuthProvider>
        <UserThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pesquisa"
              element={
                <ProtectedRoute>
                  <Index />
                </ProtectedRoute>
              }
            />
            <Route
              path="/unidade/:id"
              element={
                <ProtectedRoute>
                  <UnitDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mapa"
              element={
                <ProtectedRoute>
                  <MapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/unidade/:cidade/cursos"
              element={
                <ProtectedRoute>
                  <CoursesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/unidade/:cidade/cursos/:cursoSerie"
              element={
                <ProtectedRoute>
                  <DisciplinasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/contagem-turmas"
              element={
                <ProtectedRoute>
                  <ClassCountsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/calendario"
              element={
                <ProtectedRoute>
                  <CalendarPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feedbacks"
              element={
                <ProtectedRoute>
                  <FeedbackPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gerentes"
              element={
                <ProtectedRoute>
                  <ManagersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documentos"
              element={
                <ProtectedRoute>
                  <DocumentosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/documentos/:cidade"
              element={
                <ProtectedRoute>
                  <DocumentosCidadePage />
                </ProtectedRoute>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </UserThemeProvider>
        </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
