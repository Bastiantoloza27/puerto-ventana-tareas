import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import AppLayout from '@/components/apr/AppLayout';
import Splash from '@/components/apr/Splash';
import MiTurno from '@/pages/MiTurno';
import Programacion from '@/pages/Programacion';
import Cierre from '@/pages/Cierre';
import Reportes from '@/pages/Reportes';
import Catalogo from '@/pages/Catalogo';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import Usuarios from '@/pages/Usuarios';
import Inicio from '@/pages/Inicio';
import Vigilantes from '@/pages/Vigilantes';
import Coordinacion from '@/pages/Coordinacion';
import Incidentes from '@/pages/Incidentes';
import Mfa from '@/pages/Mfa';
import Investigacion from '@/pages/Investigacion';
import Fiscalizacion from '@/pages/Fiscalizacion';
import ChequeoEquipos from '@/pages/ChequeoEquipos';
import Soporte from '@/pages/Soporte';
import Hallazgos from '@/pages/Hallazgos';
// Add page imports here

// Sin sesión: al login, recordando a dónde iba (por ejemplo, el checklist que abrió desde un correo).
const LoginRedirect = () => {
  const { pathname, search } = useLocation();
  const destino = pathname + search;
  return <Navigate to={destino !== "/" ? "/login?returnTo=" + encodeURIComponent(destino) : "/login"} replace />;
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<LoginRedirect />} />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/turno" element={<MiTurno />} />
          <Route path="/programacion" element={<Programacion />} />
          <Route path="/cierre" element={<Cierre />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/vigilantes" element={<Vigilantes />} />
          <Route path="/coordinacion" element={<Coordinacion />} />
          <Route path="/incidentes" element={<Incidentes />} />
          <Route path="/investigacion" element={<Investigacion />} />
          <Route path="/fiscalizacion" element={<Fiscalizacion />} />
          <Route path="/chequeo-equipos" element={<ChequeoEquipos />} />
          <Route path="/soporte" element={<Soporte />} />
          <Route path="/hallazgos" element={<Hallazgos />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <Splash />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App