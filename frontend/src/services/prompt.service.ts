import api from "./api";
import type { AxiosResponse } from "axios";
import type { PageResponse } from "./product.service";

export interface PromptResponse {
  id: number;
  title: string;
  slug: string;
  description?: string;
  promptContent?: string;
  negativePrompt?: string;
  toolName?: string;
  promptType: string;
  thumbnailUrl?: string;
  status: string;
  viewCount: number;
  copyCount: number;
  categoryId?: number;
  categoryName?: string;
  tags?: { id: number; name: string; slug: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface PromptFilters {
  keyword?: string;
  categoryId?: number;
  promptType?: string;
  toolName?: string;
  page?: number;
  size?: number;
  sort?: string;
}

const promptService = {
  // Public
  getPrompts: async (filters: PromptFilters = {}): Promise<PageResponse<PromptResponse>> => {
    const params = new URLSearchParams();
    if (filters.keyword) params.append("keyword", filters.keyword);
    if (filters.categoryId) params.append("categoryId", String(filters.categoryId));
    if (filters.promptType) params.append("promptType", filters.promptType);
    if (filters.toolName) params.append("toolName", filters.toolName);
    if (filters.page !== undefined) params.append("page", String(filters.page));
    if (filters.size) params.append("size", String(filters.size));
    if (filters.sort) params.append("sort", filters.sort);

    const response: AxiosResponse<PageResponse<PromptResponse>> = await api.get(
      `/public/prompts?${params.toString()}`
    );
    return response.data;
  },

  getPromptBySlug: async (slug: string): Promise<PromptResponse> => {
    const response: AxiosResponse<PromptResponse> = await api.get(`/public/prompts/${slug}`);
    return response.data;
  },

  getPopularPrompts: async (size = 8): Promise<PageResponse<PromptResponse>> => {
    const response: AxiosResponse<PageResponse<PromptResponse>> = await api.get(
      `/public/prompts/popular?size=${size}`
    );
    return response.data;
  },

  copyPrompt: async (id: number): Promise<void> => {
    await api.post(`/public/prompts/${id}/copy`);
  },

  // Admin
  adminGetPrompts: async (filters: PromptFilters & { status?: string } = {}): Promise<PageResponse<PromptResponse>> => {
    const params = new URLSearchParams();
    if (filters.keyword) params.append("keyword", filters.keyword);
    if (filters.categoryId) params.append("categoryId", String(filters.categoryId));
    if (filters.promptType) params.append("promptType", filters.promptType);
    if (filters.status) params.append("status", filters.status);
    if (filters.page !== undefined) params.append("page", String(filters.page));
    if (filters.size) params.append("size", String(filters.size));
    if (filters.sort) params.append("sort", filters.sort);

    const response: AxiosResponse<PageResponse<PromptResponse>> = await api.get(
      `/admin/prompts?${params.toString()}`
    );
    return response.data;
  },

  adminGetPrompt: async (id: number): Promise<PromptResponse> => {
    const response: AxiosResponse<PromptResponse> = await api.get(`/admin/prompts/${id}`);
    return response.data;
  },

  adminCreatePrompt: async (data: Record<string, unknown>): Promise<PromptResponse> => {
    const response: AxiosResponse<PromptResponse> = await api.post("/admin/prompts", data);
    return response.data;
  },

  adminUpdatePrompt: async (id: number, data: Record<string, unknown>): Promise<PromptResponse> => {
    const response: AxiosResponse<PromptResponse> = await api.put(`/admin/prompts/${id}`, data);
    return response.data;
  },

  adminDeletePrompt: async (id: number): Promise<void> => {
    await api.delete(`/admin/prompts/${id}`);
  },
};

export default promptService;
