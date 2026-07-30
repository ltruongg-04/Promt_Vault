import { create } from "zustand";

export interface User {
  id: number;
  username: string;
  email: string;
  role: "USER" | "ADMIN";
  status: string;
  emailVerified: boolean;
  profile?: {
    fullName?: string;
    phone?: string;
    avatarUrl?: string;
    dateOfBirth?: string;
  };
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      // Clear the auth cookie used by middleware
      document.cookie = "isLoggedIn=; path=/; max-age=0; SameSite=Lax";
    }
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },
}));
