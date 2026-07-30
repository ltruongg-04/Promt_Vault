"use client";

import { useCallback, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import authService from "@/services/auth.service";
import type {
  LoginPayload,
  RegisterPayload,
} from "@/services/auth.service";

/**
 * Helper to set a simple cookie for middleware route protection.
 * This cookie is NOT the JWT token — it's just a boolean flag.
 */
function setAuthCookie(loggedIn: boolean) {
  if (typeof document !== "undefined") {
    if (loggedIn) {
      document.cookie = "isLoggedIn=true; path=/; max-age=2592000; SameSite=Lax";
    } else {
      document.cookie = "isLoggedIn=; path=/; max-age=0; SameSite=Lax";
    }
  }
}

/**
 * Hook quản lý auth state.
 * - Tự động kiểm tra session khi mount.
 * - Cung cấp login, register, logout functions.
 * - Syncs auth cookie for middleware route protection.
 */
export function useAuth() {
  const { user, isAuthenticated, isLoading, setUser, setLoading, logout: clearAuth } = useAuthStore();

  /**
   * Kiểm tra session hiện tại (gọi /auth/me).
   */
  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setUser(null);
      setAuthCookie(false);
      return;
    }

    try {
      const userData = await authService.getMe();
      setUser({
        id: userData.id,
        username: userData.username,
        email: userData.email,
        role: userData.role as "USER" | "ADMIN",
        status: userData.status,
        emailVerified: userData.emailVerified,
        profile: {
          fullName: userData.fullName,
          phone: userData.phone,
          avatarUrl: userData.avatarUrl,
          dateOfBirth: userData.dateOfBirth,
        },
      });
      setAuthCookie(true);
    } catch {
      clearAuth();
      setAuthCookie(false);
    }
  }, [setUser, clearAuth, setLoading]);

  /**
   * Đăng nhập.
   */
  const login = useCallback(async (payload: LoginPayload) => {
    const data = await authService.login(payload);
    localStorage.setItem("accessToken", data.accessToken);
    setUser({
      id: data.user.id,
      username: data.user.username,
      email: data.user.email,
      role: data.user.role as "USER" | "ADMIN",
      status: data.user.status,
      emailVerified: data.user.emailVerified,
      profile: {
        fullName: data.user.fullName,
        phone: data.user.phone,
        avatarUrl: data.user.avatarUrl,
        dateOfBirth: data.user.dateOfBirth,
      },
    });
    setAuthCookie(true);
    return data;
  }, [setUser]);

  /**
   * Đăng ký.
   */
  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await authService.register(payload);
    localStorage.setItem("accessToken", data.accessToken);
    setUser({
      id: data.user.id,
      username: data.user.username,
      email: data.user.email,
      role: data.user.role as "USER" | "ADMIN",
      status: data.user.status,
      emailVerified: data.user.emailVerified,
      profile: {
        fullName: data.user.fullName,
        phone: data.user.phone,
        avatarUrl: data.user.avatarUrl,
        dateOfBirth: data.user.dateOfBirth,
      },
    });
    setAuthCookie(true);
    return data;
  }, [setUser]);

  /**
   * Đăng xuất.
   */
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore error — clear local state anyway
    }
    clearAuth();
    setAuthCookie(false);
  }, [clearAuth]);

  // Auto check auth on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    checkAuth,
  };
}
