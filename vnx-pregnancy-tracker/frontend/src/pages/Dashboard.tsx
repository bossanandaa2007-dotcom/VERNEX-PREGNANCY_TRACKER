import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DoctorDashboard } from '@/components/dashboard/DoctorDashboard';
import { PatientDashboard } from '@/components/dashboard/PatientDashboard';
import { getRoleDashboardPath } from '@/lib/roleRoutes';

export default function Dashboard() {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (user?.role !== 'doctor' && user?.role !== 'patient') {
    return <Navigate to={getRoleDashboardPath(user?.role)} replace />;
  }

  return (
    <DashboardLayout>
      {user.role === 'doctor' && <DoctorDashboard />}
      {user.role === 'patient' && <PatientDashboard />}
    </DashboardLayout>
  );
}
