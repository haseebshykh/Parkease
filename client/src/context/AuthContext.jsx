import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, clearAuthToken, getAuthToken, setAuthToken } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getAuthToken()));

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!getAuthToken()) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.get("/auth/me");
        if (active) setCurrentUser(data.user);
      } catch {
        clearAuthToken();
        if (active) setCurrentUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  async function login(email, password) {
    const data = await api.post("/auth/login", { email: email.trim().toLowerCase(), password });
    setAuthToken(data.token);
    setCurrentUser(data.user);
    return data.user;
  }

  async function register({ name, email, cnic, password }) {
    const data = await api.post("/auth/register", {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      cnic: String(cnic).replace(/\D/g, ""),
      password
    });
    setAuthToken(data.token);
    setCurrentUser(data.user);
    return data.user;
  }

  async function changePassword(payload) {
    return api.patch("/auth/change-password", payload);
  }

  function logout() {
    clearAuthToken();
    setCurrentUser(null);
  }

  const value = useMemo(
    () => ({ currentUser, loading, login, register, changePassword, logout, setCurrentUser }),
    [currentUser, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}
