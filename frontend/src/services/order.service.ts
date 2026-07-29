import api from "./api";
import type { AxiosResponse } from "axios";
import type { PageResponse } from "./product.service";

export interface OrderItemResponse {
  id: number;
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  totalPrice: number;
}

export interface OrderResponse {
  id: number;
  orderCode: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  status: string;
  items: OrderItemResponse[];
  userId?: number;
  username?: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

const orderService = {
  // User
  createOrder: async (productIds: number[]): Promise<OrderResponse> => {
    const response: AxiosResponse<OrderResponse> = await api.post("/orders", { productIds });
    return response.data;
  },

  getMyOrders: async (page = 0, size = 10): Promise<PageResponse<OrderResponse>> => {
    const response: AxiosResponse<PageResponse<OrderResponse>> = await api.get(
      `/orders?page=${page}&size=${size}&sort=createdAt,desc`
    );
    return response.data;
  },

  getOrder: async (orderCode: string): Promise<OrderResponse> => {
    const response: AxiosResponse<OrderResponse> = await api.get(`/orders/${orderCode}`);
    return response.data;
  },

  cancelOrder: async (orderCode: string): Promise<OrderResponse> => {
    const response: AxiosResponse<OrderResponse> = await api.post(`/orders/${orderCode}/cancel`);
    return response.data;
  },

  // Admin
  adminGetOrders: async (params: {
    keyword?: string;
    status?: string;
    page?: number;
    size?: number;
  } = {}): Promise<PageResponse<OrderResponse>> => {
    const searchParams = new URLSearchParams();
    if (params.keyword) searchParams.append("keyword", params.keyword);
    if (params.status) searchParams.append("status", params.status);
    if (params.page !== undefined) searchParams.append("page", String(params.page));
    if (params.size) searchParams.append("size", String(params.size));
    searchParams.append("sort", "createdAt,desc");

    const response: AxiosResponse<PageResponse<OrderResponse>> = await api.get(
      `/admin/orders?${searchParams.toString()}`
    );
    return response.data;
  },

  adminGetOrder: async (orderCode: string): Promise<OrderResponse> => {
    const response: AxiosResponse<OrderResponse> = await api.get(`/admin/orders/${orderCode}`);
    return response.data;
  },

  adminUpdateStatus: async (orderCode: string, status: string): Promise<OrderResponse> => {
    const response: AxiosResponse<OrderResponse> = await api.patch(
      `/admin/orders/${orderCode}/status`,
      { status }
    );
    return response.data;
  },
};

export default orderService;
