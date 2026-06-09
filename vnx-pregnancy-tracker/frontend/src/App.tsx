import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { UserRole } from "@/types";
import { getRoleDashboardPath } from "@/lib/roleRoutes";

/* Pages */
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Profile from "./pages/Profile";
import Analytics from "./pages/Analytics";
import Guide from "./pages/Guide";
import Library from "./pages/Library";
import Chat from "./pages/Chat";
import NotFound from "./pages/NotFound";
import EditProfile from "./pages/EditProfile";
import Diary from "./pages/Diary";
import DoctorInfo from "./pages/DoctorInfo";
import HospitalInfo from "./pages/HospitalInfo";
import Appointments from "./pages/Appointments";

import DoctorAnalytics from "./pages/DoctorAnalytics";
import DoctorChat from "./pages/DoctorChat";
import DoctorChatRoom from "./pages/DoctorChatRoom";
import DoctorAppointments from "./pages/DoctorAppointments";
import DoctorProfile from "./pages/DoctorProfile";
import DoctorEditProfile from "./pages/DoctorEditProfile";

import AdminDashboard from "./pages/AdminDashboard";
import AdminDoctorDetail from "./pages/AdminDoctorDetail";
import AdminDoctorProfile from "./pages/AdminDoctorProfile";

const queryClient = new QueryClient();

/* ---------------- PROTECTED ROUTE ---------------- */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function RoleProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!user?.role || !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleDashboardPath(user?.role)} replace />;
  }

  return <>{children}</>;
}

/* ---------------- ROUTES ---------------- */
function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Auth */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={getRoleDashboardPath(user?.role)} replace />
          ) : (
            <Login />
          )
        }
      />

      {/* ================= PATIENT ================= */}
      <Route
        path="/patient/dashboard"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <Dashboard />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Navigate to={getRoleDashboardPath(user?.role)} replace />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patients"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <Patients />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <Profile />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/profile/edit"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <EditProfile />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/analytics"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <Analytics />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/guide"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <Guide />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/library"
        element={
          <RoleProtectedRoute allowedRoles={['patient', 'doctor']}>
            <Library />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/chat"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <Chat />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/diary"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <Diary />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/doctorinfo"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <DoctorInfo />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/hospitalinfo"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <HospitalInfo />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/appointments"
        element={
          <RoleProtectedRoute allowedRoles={['patient']}>
            <Appointments />
          </RoleProtectedRoute>
        }
      />

      {/* ================= DOCTOR ================= */}
      <Route
        path="/doctor/dashboard"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <Dashboard />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/doctor/profile"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <DoctorProfile />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/doctor/profile/edit"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <DoctorEditProfile />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/doctor/appointments"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <DoctorAppointments />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/doctor/analytics"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <DoctorAnalytics />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/doctor/analytics/:patientId"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <Analytics />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/doctor/chat"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <DoctorChat />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/doctor/chat/:patientId"
        element={
          <RoleProtectedRoute allowedRoles={['doctor']}>
            <DoctorChatRoom />
          </RoleProtectedRoute>
        }
      />

      {/* ================= ADMIN ================= */}
      <Route
        path="/admin/dashboard"
        element={
          <RoleProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </RoleProtectedRoute>
        }
      />

      <Route
  path="/admin/doctors/:doctorId"
  element={
    <RoleProtectedRoute allowedRoles={['admin']}>
      <AdminDoctorProfile />
    </RoleProtectedRoute>
  }
/>

<Route
  path="/admin/doctors/:doctorId/patients"
  element={
    <RoleProtectedRoute allowedRoles={['admin']}>
      <AdminDoctorDetail />
    </RoleProtectedRoute>
  }
/>


      {/* Default */}
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? getRoleDashboardPath(user?.role) : '/login'}
            replace
          />
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

/* ---------------- APP ROOT ---------------- */
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <ScrollToTop />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
