import type { AuthUser } from "@/src/constants/sidebarConfig";
import { mapBackendRole } from "@/src/lib/role-access";

const PENDING_EMAIL_KEY = "auth_pending_email";
const DEV_OTP_KEY = "auth_dev_otp";
const RESET_EMAIL_KEY = "auth_reset_email";
const TOKEN_KEY = "token";
const USER_KEY = "auth_user";

// OTP verify page mate email yaad rakhe
export const setPendingEmail = (email: string) => {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email);
  }
};

export const getPendingEmail = (): string | null => {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(PENDING_EMAIL_KEY);
};

export const clearPendingEmail = () => {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
    sessionStorage.removeItem(DEV_OTP_KEY);
  }
};

export const setDevOtp = (otp: string) => {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(DEV_OTP_KEY, otp);
  }
};

export const getDevOtp = (): string | null => {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(DEV_OTP_KEY);
};

export const clearDevOtp = () => {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(DEV_OTP_KEY);
  }
};

export function setResetEmail(email: string) {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(RESET_EMAIL_KEY, email);
  }
}

export function getResetEmail(): string {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(RESET_EMAIL_KEY) ?? "";
}

export function clearResetEmail() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(RESET_EMAIL_KEY);
  }
}

export function setToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_KEY) ?? "";
}

export function clearToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
  }
}

type BackendUser = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: number;
  department?: {
    _id?: string;
    id?: string;
    name?: string;
  };
};

export function setAuthUserFromBackend(user?: BackendUser | null) {
  if (!user) return;
  const authUser: AuthUser = {
    id: user._id ?? user.id,
    name: user.name,
    email: user.email,
    role: mapBackendRole(user.role),
    avatar: `https://i.pravatar.cc/100?u=${encodeURIComponent(user.email)}`,
    department: user.department,
  };
  setAuthUser(authUser);
}

export function setAuthUser(user: AuthUser) {
  if (typeof window !== "undefined") {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuthUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(USER_KEY);
  }
}

export function clearAuth() {
  clearToken();
  clearAuthUser();
}

export function isAuthenticated(): boolean {
  return Boolean(getToken() && getAuthUser());
}
