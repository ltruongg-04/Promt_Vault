import api from "./api";
import type { AxiosResponse } from "axios";

export interface CategoryResponse {
  id: number;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  displayOrder: number;
  status: string;
  createdAt: string;
}

const categoryService = {
  getActiveCategories: async (): Promise<CategoryResponse[]> => {
    const response: AxiosResponse<CategoryResponse[]> = await api.get("/public/categories");
    return response.data;
  },

  getCategoryBySlug: async (slug: string): Promise<CategoryResponse> => {
    const response: AxiosResponse<CategoryResponse> = await api.get(`/public/categories/${slug}`);
    return response.data;
  },

  // Admin
  getAllCategories: async (): Promise<CategoryResponse[]> => {
    const response: AxiosResponse<CategoryResponse[]> = await api.get("/admin/categories");
    return response.data;
  },

  createCategory: async (data: Partial<CategoryResponse>): Promise<CategoryResponse> => {
    const response: AxiosResponse<CategoryResponse> = await api.post("/admin/categories", data);
    return response.data;
  },

  updateCategory: async (id: number, data: Partial<CategoryResponse>): Promise<CategoryResponse> => {
    const response: AxiosResponse<CategoryResponse> = await api.put(`/admin/categories/${id}`, data);
    return response.data;
  },

  deleteCategory: async (id: number): Promise<void> => {
    await api.delete(`/admin/categories/${id}`);
  },
};

export default categoryService;
