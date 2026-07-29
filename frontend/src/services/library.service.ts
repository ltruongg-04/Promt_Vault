import api from "./api";
import type { AxiosResponse } from "axios";
import type { ProductResponse, PageResponse } from "./product.service";

export interface LibraryProduct {
  id: number;
  name: string;
  slug: string;
  thumbnailUrl: string;
  version: string;
  resourceCount: number;
  accessType: string;
  startedAt: string;
  expiredAt: string | null;
}

export interface ProductResourceItem {
  id: number;
  name: string;
  type: string;
  isDownloadable: boolean;
  url: string;
}

const libraryService = {
  getLibrary: async (page = 0, size = 12): Promise<PageResponse<ProductResponse>> => {
    const response: AxiosResponse<PageResponse<ProductResponse>> = await api.get(
      `/me/library?page=${page}&size=${size}`
    );
    return response.data;
  },

  getProduct: async (productId: number): Promise<LibraryProduct> => {
    const response: AxiosResponse<LibraryProduct> = await api.get(`/me/library/${productId}`);
    return response.data;
  },

  getResources: async (productId: number): Promise<ProductResourceItem[]> => {
    const response: AxiosResponse<ProductResourceItem[]> = await api.get(
      `/me/library/${productId}/resources`
    );
    return response.data;
  },

  checkAccess: async (productId: number): Promise<boolean> => {
    const response: AxiosResponse<{ hasAccess: boolean }> = await api.get(
      `/me/library/check/${productId}`
    );
    return response.data.hasAccess;
  },
};

export default libraryService;
