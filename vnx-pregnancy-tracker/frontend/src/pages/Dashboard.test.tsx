// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import type React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import Dashboard from './Dashboard';

const authState = vi.hoisted(() => ({
  user: null as { role: 'admin' | 'doctor' | 'patient' } | null,
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: authState.user }),
}));

vi.mock('@/components/layout/DashboardLayout', () => ({
  DashboardLayout: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dashboard-layout">{children}</div>
  ),
}));

vi.mock('@/components/dashboard/DoctorDashboard', () => ({
  DoctorDashboard: () => <div data-testid="doctor-dashboard" />,
}));

vi.mock('@/components/dashboard/PatientDashboard', () => ({
  PatientDashboard: () => <div data-testid="patient-dashboard" />,
}));

describe('Dashboard', () => {
  it('redirects admin users without rendering PatientDashboard', () => {
    authState.user = { role: 'admin' };

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin/dashboard" element={<div data-testid="admin-dashboard" />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('admin-dashboard')).toBeInTheDocument();
    expect(screen.queryByTestId('patient-dashboard')).not.toBeInTheDocument();
  });
});
