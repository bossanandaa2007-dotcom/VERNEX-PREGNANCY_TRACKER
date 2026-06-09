import { UserRole } from '@/types';

export function getRoleDashboardPath(role?: UserRole | null) {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'doctor':
      return '/doctor/dashboard';
    case 'patient':
      return '/patient/dashboard';
    default:
      return '/login';
  }
}
