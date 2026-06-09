import { describe, expect, it } from 'vitest';

import { getRoleDashboardPath } from './roleRoutes';

describe('getRoleDashboardPath', () => {
  it('routes known roles to their dashboards', () => {
    expect(getRoleDashboardPath('admin')).toBe('/admin/dashboard');
    expect(getRoleDashboardPath('doctor')).toBe('/doctor/dashboard');
    expect(getRoleDashboardPath('patient')).toBe('/patient/dashboard');
  });

  it('routes unknown or missing roles to login', () => {
    expect(getRoleDashboardPath(null)).toBe('/login');
    expect(getRoleDashboardPath(undefined)).toBe('/login');
  });
});
