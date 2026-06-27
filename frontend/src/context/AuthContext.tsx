"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import { mockUser, type AuthUser, type UserRole } from "@/src/constants/sidebarConfig";
import {
  getAuthUser,
  getToken,
  clearAuth,
  setAuthUser,
  setAuthUserFromBackend,
} from "@/src/lib/auth-storage";
import { useIsClient } from "@/src/hooks/use-is-client";
import { api } from "@/src/lib/api-client";

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  isLoggedIn: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const isClient = useIsClient();
  const roleParam = searchParams.get("role");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      const token = getToken();
      if (!token) {
        if (roleParam && process.env.NODE_ENV === "development") {
          const mockUserWithRole = { ...mockUser, role: roleParam as UserRole };
          setUser(mockUserWithRole);
          setAuthUser(mockUserWithRole);
        } else {
          setUser(null);
        }
        return;
      }

      const res = await api.get("/me");
      if (res && res.success && res.user) {
        setAuthUserFromBackend(res.user);
        setUser(getAuthUser());
      } else {
        throw new Error("Invalid user response");
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
      clearAuth();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isClient) {
      fetchCurrentUser();
    }
  }, [isClient, roleParam]);

  function switchRole(role: UserRole) {
    const stored = getAuthUser();
    const base = stored ?? mockUser;

    if (getToken() && process.env.NODE_ENV === "production" && base.role !== role) {
      return;
    }

    const updatedUser = { ...base, role };
    setUser(updatedUser);
    setAuthUser(updatedUser);
  }

  function logout() {
    clearAuth();
    setUser(null);
    window.location.href = "/auth/login";
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        logout,
        switchRole,
        isLoggedIn: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

