import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import * as api from "@/services/api";
import { storage } from "@/utils/storage";
import type { LoginPayload, RegisterPayload, User } from "@/types/auth";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!storage.getAccessToken()) {
      setUser(null);
      return;
    }
    try {
      const current = await api.getCurrentUser();
      setUser(current);
    } catch {
      storage.clearTokens();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));

    const handleUnauthorized = () => {
      storage.clearTokens();
      setUser(null);
    };
    window.addEventListener("parwaz:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("parwaz:unauthorized", handleUnauthorized);
  }, [refreshUser]);

  const login = useCallback(async (payload: LoginPayload) => {
    const { user: loggedInUser, tokens } = await api.login(payload);
    storage.setTokens(tokens.access_token, tokens.refresh_token);
    setUser(loggedInUser);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    await api.register(payload);
    await login({ email: payload.email, password: payload.password });
  }, [login]);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: !!user, loading, login, register, logout, refreshUser }),
    [user, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
