import { API_BASE } from '@/config/api';

export function getAuthHeaders(headers?: HeadersInit): HeadersInit {
  const token = localStorage.getItem('vnx_token');
  return {
    ...(headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const response = await fetch(input, {
    ...init,
    headers: getAuthHeaders(init.headers),
  });

  if (response.status === 401) {
    localStorage.removeItem('vnx_token');
    localStorage.removeItem('vnx_user');
    if (window.location.pathname !== '/login') {
      window.location.replace('/login');
    }
  }

  return response;
}

export { API_BASE };
