import { createContext, useContext, useMemo, useState } from "react";
import { authApi } from "../lib/api.js";
import { clearStoredSession, getStoredSession, setStoredSession } from "../lib/auth.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() => getStoredSession());

  const saveSession = (nextSession) => {
    setStoredSession(nextSession);
    setSession(nextSession);
    return nextSession;
  };

  const signIn = async (payload) => saveSession(await authApi.login(payload));
  const signUp = async (payload) => saveSession(await authApi.register(payload));
  const signOut = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // The backend logout endpoint is not stateful. Clear local session regardless.
    }

    clearStoredSession();
    setSession(null);
  };
  const updateUser = (updates) => {
    if (!session) {
      return null;
    }

    return saveSession({
      ...session,
      user: {
        ...session.user,
        ...updates,
      },
    });
  };

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.token),
      signIn,
      signUp,
      signOut,
      updateUser,
    }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
