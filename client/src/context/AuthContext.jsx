import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../services/api";
import { Loading } from "../components/UI";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleExpiredSession = () => setUser(null);
    window.addEventListener("sentineldesk:session-expired", handleExpiredSession);
    authApi.me()
      .then((response) => setUser(response.data.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
    return () => window.removeEventListener("sentineldesk:session-expired", handleExpiredSession);
  }, []);

  const value = useMemo(() => ({
    user,
    login: async (credentials) => {
      const response = await authApi.login(credentials);
      setUser(response.data.data);
    },
    register: async (credentials) => {
      const response = await authApi.register(credentials);
      setUser(response.data.data);
    },
    logout: async () => {
      await authApi.logout();
      setUser(null);
    },
  }), [user]);

  if (loading) return <Loading />;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
