import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("vidara_token"));
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(Boolean(token));

  const applySession = useCallback((session) => {
    localStorage.setItem("vidara_token", session.token);
    setToken(session.token);
    setUser(session.user);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await api.post("/auth/login", credentials);
      applySession(data.data);
      return data.data.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await api.post("/auth/register", payload);
      applySession(data.data);
      return data.data.user;
    },
    [applySession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("vidara_token");
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem("vidara_token")) {
      setBootstrapping(false);
      return;
    }

    try {
      const { data } = await api.get("/auth/me");
      setUser(data.data.user);
    } catch {
      logout();
    } finally {
      setBootstrapping(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(user && token),
      bootstrapping,
      login,
      register,
      logout,
      setUser,
      refreshUser
    }),
    [bootstrapping, login, logout, refreshUser, register, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
