import api from "./api";
import type { AxiosResponse } from "axios";

// ==========================================
// Types
// ==========================================

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  fullName?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
  dateOfBirth?: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserResponse;
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  createdAt: string;
}

export interface MessageResponse {
  message: string;
}

// ==========================================
// Auth API calls
// ==========================================

const authService = {
  /**
   * Đăng ký tài khoản mới.
   */
  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post(
      "/auth/register",
      payload
    );
    return response.data;
  },

  /**
   * Đăng nhập bằng email + password.
   */
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post(
      "/auth/login",
      payload
    );
    return response.data;
  },

  /**
   * Làm mới access token bằng refresh token cookie.
   */
  refreshToken: async (): Promise<AuthResponse> => {
    const response: AxiosResponse<AuthResponse> = await api.post(
      "/auth/refresh"
    );
    return response.data;
  },

  /**
   * Đăng xuất.
   */
  logout: async (): Promise<MessageResponse> => {
    const response: AxiosResponse<MessageResponse> = await api.post(
      "/auth/logout"
    );
    return response.data;
  },

  /**
   * Lấy thông tin user hiện tại.
   */
  getMe: async (): Promise<UserResponse> => {
    const response: AxiosResponse<UserResponse> = await api.get("/auth/me");
    return response.data;
  },

  /**
   * Cập nhật thông tin cá nhân.
   */
  updateProfile: async (
    payload: UpdateProfilePayload
  ): Promise<UserResponse> => {
    const response: AxiosResponse<UserResponse> = await api.put(
      "/me/profile",
      payload
    );
    return response.data;
  },

  /**
   * Đổi mật khẩu.
   */
  changePassword: async (
    payload: ChangePasswordPayload
  ): Promise<MessageResponse> => {
    const response: AxiosResponse<MessageResponse> = await api.put(
      "/me/change-password",
      payload
    );
    return response.data;
  },
};

export default authService;
