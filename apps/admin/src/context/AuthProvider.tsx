import { createContext, useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { AxiosInstance } from "@/utils/AxiosInstance";
import { queryClient } from "@/lib/queryClient";
import { type LoginRequest } from "@/types/types";
import { ValidateLoginInput } from "../utils/ValidateInput";

export interface AuthUser {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string | null;
  mustChangePassword?: boolean;
  termsAcceptedAt?: string | Date | null;
  [key: string]: unknown;
}

export interface AuthState {
  data?: {
    user?: AuthUser;
    [key: string]: unknown;
  };
  user?: AuthUser;
  accessToken?: string;
  [key: string]: unknown;
}

export type AuthContextType = {
  auth: AuthState;
  setAuth: React.Dispatch<React.SetStateAction<AuthState>>;
  login: (userData: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  loginMutation: any;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

const AUTH_USER_KEY = "bq_user";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  // Synchronously hydrate cached user profile for instant 0ms rendering
  const [auth, setAuth] = useState<AuthState>(() => {
    try {
      const stored = localStorage.getItem(AUTH_USER_KEY);
      if (stored) {
        const user = JSON.parse(stored);
        if (user?.id || user?._id) {
          return {
            user,
            data: { user },
          };
        }
      }
    } catch {
      // ignore JSON parse errors
    }
    return {};
  });

  const navigate = useNavigate();
  const location = useLocation();
  const stateFrom = (location.state as any)?.from;
  const rawFrom = typeof stateFrom === "string" ? stateFrom : stateFrom?.pathname;
  const from = (!rawFrom || rawFrom === "/login" || rawFrom.startsWith("/login")) ? "/" : rawFrom;

  // Automatically keep cached user profile in sync with auth state
  useEffect(() => {
    try {
      const currentUser = auth?.data?.user || auth?.user;
      if (currentUser?.id || (currentUser as any)?._id) {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
      } else if (!auth?.accessToken && !currentUser) {
        localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [auth]);

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const response = await AxiosInstance.post("/auth/login", credentials);
      return response.data;
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await AxiosInstance.post("/auth/logout");
      return response.data;
    },
  });

  const login = async (userData: LoginRequest) => {
    try {
      const validateLoginInput = ValidateLoginInput(userData);
      if (!validateLoginInput.success) {
        return console.error("Login failed:", validateLoginInput.error.flatten().fieldErrors);
      }
      const response = await loginMutation.mutateAsync(userData);
      const rawData = response?.data || response;
      const user = rawData?.user || rawData;

      try {
        if (user?.id || user?._id) {
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
        }
      } catch {
        // ignore storage errors
      }

      setAuth({
        ...response,
        data: {
          ...rawData,
          user,
        },
        user,
        accessToken: rawData?.accessToken || response?.accessToken,
      });

      console.log("Login successful:", response);
      navigate(from === "/login" ? "/" : from, { replace: true });
    } catch (error: any) {
      console.error("Login failed:", error?.response?.data?.message || error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setAuth({});
      try {
        localStorage.removeItem(AUTH_USER_KEY);
      } catch (err) {
        console.error("Failed to clear auth storage:", err);
      }
      queryClient.clear();
      navigate("/login", { replace: true });
    }
  };

  return (
    <AuthContext.Provider value={{ auth, setAuth, login, logout, loginMutation }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
