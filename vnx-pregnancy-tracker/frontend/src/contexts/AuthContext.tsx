import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '@/types';
import { API_BASE } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<UserRole>;
  logout: () => void;
  updateUser: (patch: Partial<User> & Record<string, any>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem('vnx_user');
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('vnx_token'));

  const login = async (email: string, password: string, role: UserRole) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();
      console.log('LOGIN RESPONSE =>', data); // keep for now

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Login failed');
      }
      if (!data.token) {
        throw new Error('Login response missing token');
      }

      /* ================= ADMIN ================= */
      if (data.role === 'admin') {
        const nextUser = {
          id: data.user._id || data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: 'admin' as UserRole,
        };
        setUser(nextUser);
        setToken(data.token);
        localStorage.setItem('vnx_user', JSON.stringify(nextUser));
        localStorage.setItem('vnx_token', data.token);
        return 'admin';
      }

      /* ================= DOCTOR / PATIENT ================= */
      if (!data.user) {
        throw new Error('User object missing in login response');
      }

      const realId = data.user._id || data.user.id;

      if (!realId) {
        console.error('USER OBJECT =>', data.user);
        throw new Error('User ID missing in login response');
      }

      const nextUser = {
        id: realId, // works for both _id and id
        name: data.user.name,
        email: data.user.email,
        role: data.role as UserRole,
        specialty: data.user.specialty,
        phone: data.user.phone,
        qualification: data.user.qualification,
        experience: data.user.experience,
        hospital: data.user.hospital,
        location: data.user.location,
        age: data.user.age,
        pregnancyStartDate: data.user.pregnancyStartDate,
        gestationalWeek: data.user.gestationalWeek,
        contactPhone: data.user.contactPhone,
        riskStatus: data.user.riskStatus,
        doctorId: data.user.doctorId,
        husbandPhone: data.user.husbandPhone,
      };

      setUser(nextUser);
      setToken(data.token);
      localStorage.setItem('vnx_user', JSON.stringify(nextUser));
      localStorage.setItem('vnx_token', data.token);
      return nextUser.role;
    } catch (error: any) {
      console.error('Login error:', error);
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error('Cannot connect to backend. Start the backend server on http://localhost:4000 and refresh the page.');
      }
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('vnx_user');
    localStorage.removeItem('vnx_token');
  };

  const updateUser = (patch: Partial<User> & Record<string, any>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const nextUser = { ...prev, ...patch };
      localStorage.setItem('vnx_user', JSON.stringify(nextUser));
      return nextUser as User;
    });
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user && !!token, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
