import api from "./api";
import type { AxiosResponse } from "axios";

export interface TagResponse {
  id: number;
  name: string;
  slug: string;
}

export interface ProductMedia {
  id: number;
  mediaType: string;
  mediaUrl: string;
  displayOrder: number;
}

export interface ProductResource {
  id: number;
  resourceName: string;
  resourceType: string;
  resourceUrl: string;
  isDownloadable: boolean;
}

export interface ProductResponse {
  id: number;
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  productType: string;
  accessType: string;
  price: number;
  salePrice?: number;
  effectivePrice: number;
  thumbnailUrl?: string;
  demoVideoUrl?: string;
  version?: string;
  status: string;
  viewCount: number;
  soldCount: number;
  rating: number;
  reviewCount: number;
  benefits?: string[];
  warrantyDays?: number;
  // Workflow-specific
  workflowSteps?: string[];
  inputRequirements?: string[];
  outputFormats?: string[];
  aiToolsUsed?: string[];
  categoryId?: number;
  categoryName?: string;
  categorySlug?: string;
  createdById?: number;
  createdByUsername?: string;
  tags?: TagResponse[];
  media?: ProductMedia[];
  resources?: ProductResource[];
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ProductFilters {
  keyword?: string;
  categoryId?: number;
  productType?: string;
  accessType?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
  sort?: string;
}

const productService = {
  // ==========================================
  // Public
  // ==========================================

  getProducts: async (filters: ProductFilters = {}): Promise<PageResponse<ProductResponse>> => {
    const params = new URLSearchParams();
    if (filters.keyword) params.append("keyword", filters.keyword);
    if (filters.categoryId) params.append("categoryId", String(filters.categoryId));
    if (filters.productType) params.append("productType", filters.productType);
    if (filters.accessType) params.append("accessType", filters.accessType);
    if (filters.minPrice !== undefined) params.append("minPrice", String(filters.minPrice));
    if (filters.maxPrice !== undefined) params.append("maxPrice", String(filters.maxPrice));
    if (filters.page !== undefined) params.append("page", String(filters.page));
    if (filters.size) params.append("size", String(filters.size));
    if (filters.sort) params.append("sort", filters.sort);

    const response: AxiosResponse<PageResponse<ProductResponse>> = await api.get(
      `/public/products?${params.toString()}`
    );
    return response.data;
  },

  getProductBySlug: async (slug: string): Promise<ProductResponse> => {
    const response: AxiosResponse<ProductResponse> = await api.get(`/public/products/${slug}`);
    return response.data;
  },

  getFeaturedProducts: async (size = 8): Promise<PageResponse<ProductResponse>> => {
    const response: AxiosResponse<PageResponse<ProductResponse>> = await api.get(
      `/public/products/featured?size=${size}`
    );
    return response.data;
  },

  getLatestProducts: async (size = 8): Promise<PageResponse<ProductResponse>> => {
    const response: AxiosResponse<PageResponse<ProductResponse>> = await api.get(
      `/public/products/latest?size=${size}`
    );
    return response.data;
  },

  getPopularProducts: async (size = 8): Promise<PageResponse<ProductResponse>> => {
    const response: AxiosResponse<PageResponse<ProductResponse>> = await api.get(
      `/public/products/popular?size=${size}`
    );
    return response.data;
  },

  // ==========================================
  // Admin
  // ==========================================

  adminGetProducts: async (filters: ProductFilters & { status?: string } = {}): Promise<PageResponse<ProductResponse>> => {
    const params = new URLSearchParams();
    if (filters.keyword) params.append("keyword", filters.keyword);
    if (filters.categoryId) params.append("categoryId", String(filters.categoryId));
    if (filters.productType) params.append("productType", filters.productType);
    if (filters.accessType) params.append("accessType", filters.accessType);
    if (filters.status) params.append("status", filters.status);
    if (filters.page !== undefined) params.append("page", String(filters.page));
    if (filters.size) params.append("size", String(filters.size));
    if (filters.sort) params.append("sort", filters.sort);

    const response: AxiosResponse<PageResponse<ProductResponse>> = await api.get(
      `/admin/products?${params.toString()}`
    );
    return response.data;
  },

  adminGetProduct: async (id: number): Promise<ProductResponse> => {
    const response: AxiosResponse<ProductResponse> = await api.get(`/admin/products/${id}`);
    return response.data;
  },

  adminCreateProduct: async (data: Record<string, unknown>): Promise<ProductResponse> => {
    const response: AxiosResponse<ProductResponse> = await api.post("/admin/products", data);
    return response.data;
  },

  adminUpdateProduct: async (id: number, data: Record<string, unknown>): Promise<ProductResponse> => {
    const response: AxiosResponse<ProductResponse> = await api.put(`/admin/products/${id}`, data);
    return response.data;
  },

  adminUpdateStatus: async (id: number, status: string): Promise<void> => {
    await api.patch(`/admin/products/${id}/status?status=${status}`);
  },

  adminDeleteProduct: async (id: number): Promise<void> => {
    await api.delete(`/admin/products/${id}`);
  },

  // Tags
  getTags: async (): Promise<TagResponse[]> => {
    const response: AxiosResponse<TagResponse[]> = await api.get("/public/tags");
    return response.data;
  },

  // Reviews (public read + authenticated write)
  getProductReviews: async (productId: number, page = 0, size = 5): Promise<PageResponse<ReviewResponse>> => {
    const response: AxiosResponse<PageResponse<ReviewResponse>> = await api.get(
      `/public/products/${productId}/reviews?page=${page}&size=${size}&sort=createdAt,desc`
    );
    return response.data;
  },

  createReview: async (productId: number, rating: number, comment: string): Promise<ReviewResponse> => {
    const response: AxiosResponse<ReviewResponse> = await api.post(
      `/me/products/${productId}/reviews`,
      { rating, comment }
    );
    return response.data;
  },

  updateReview: async (reviewId: number, rating: number, comment: string): Promise<ReviewResponse> => {
    const response: AxiosResponse<ReviewResponse> = await api.put(
      `/me/reviews/${reviewId}`,
      { rating, comment }
    );
    return response.data;
  },

  deleteReview: async (reviewId: number): Promise<void> => {
    await api.delete(`/me/reviews/${reviewId}`);
  },
};

export default productService;

export interface ReviewResponse {
  id: number;
  userId: number;
  username: string;
  rating: number;
  comment?: string;
  status: string;
  createdAt: string;
}
