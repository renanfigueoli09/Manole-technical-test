'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { LoginPayload, LoginResponse } from '@/lib/types';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setState((prev) => ({ ...prev, isAuthenticated: !!token, isLoading: false }));
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<void> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const { data } = await api.post<LoginResponse>('/auth/', payload);
      localStorage.setItem('access_token', data.access_token);
      setState({ isAuthenticated: true, isLoading: false, error: null });
    } catch (err: any) {
      const message =
        err?.response?.data?.message || 'Credenciais inválidas. Tente novamente.';
      setState({ isAuthenticated: false, isLoading: false, error: message });
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    setState({ isAuthenticated: false, isLoading: false, error: null });
  }, []);

  return { ...state, login, logout };
}
