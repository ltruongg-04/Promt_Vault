import api from "./api";
import type { AxiosResponse } from "axios";
import type { ProductResponse, PageResponse } from "./product.service";

export interface ProfileData {
  id: number;
  username: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
  profile: {
    fullName: string;
    phone: string;
    avatarUrl: string;
    dateOfBirth: string;
  };
}

export interface ProfileUpdateData {
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
  dateOfBirth?: string;
}

const userService = {
  // Fix: Backend ProfileController chỉ expose GET /api/v1/me/profile/detail
  // (không phải /me/profile) → sửa URL để tránh 500
  getProfile: async (): Promise<ProfileData> => {
    const response: AxiosResponse<ProfileData> = await api.get("/me/profile/detail");
    return response.data;
  },

  updateProfile: async (data: ProfileUpdateData): Promise<void> => {
    await api.put("/me/profile", data);
  },

  // Favorites
  getFavorites: async (page = 0, size = 12): Promise<PageResponse<ProductResponse>> => {
    const response: AxiosResponse<PageResponse<ProductResponse>> = await api.get(
      `/me/favorites?page=${page}&size=${size}`
    );
    return response.data;
  },

  getFavoriteIds: async (): Promise<number[]> => {
    const response: AxiosResponse<number[]> = await api.get("/me/favorites/ids");
    return response.data;
  },

  checkFavorite: async (productId: number): Promise<boolean> => {
    const response: AxiosResponse<{ isFavorite: boolean }> = await api.get(
      `/me/favorites/check/${productId}`
    );
    return response.data.isFavorite;
  },

  addFavorite: async (productId: number): Promise<void> => {
    await api.post(`/me/favorites/${productId}`);
  },

  removeFavorite: async (productId: number): Promise<void> => {
    await api.delete(`/me/favorites/${productId}`);
  },
};

export default userService;
