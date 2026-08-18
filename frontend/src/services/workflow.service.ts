import api from "./api";
import type { AxiosResponse } from "axios";

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  inputs: string[];
  outputType: string;
  estimatedTime: string;
}

export interface WorkflowJob {
  id: number;
  templateName: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  progress: number;
  outputVideoUrl: string | null;
  outputThumbnailUrl: string | null;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  // Fix #7: thêm cancelledAt để đủ audit trail cho trạng thái CANCELLED
  cancelledAt: string | null;
  createdAt: string;
}

import type { PageResponse } from "./product.service";
export type { PageResponse };

/**
 * Fix #8: Helper dùng chung để resolve URL video/output từ backend.
 * Tránh duplicate logic ở nhiều page.
 * Nếu URL đã là absolute (http/https) thì giữ nguyên.
 * Nếu là relative path, ghép với base URL của server (bỏ /api/v1).
 */
export const resolveVideoUrl = (url: string): string => {
  if (url.startsWith("http")) return url;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
  return baseUrl.replace("/api/v1", "") + url;
};

const workflowService = {
  getTemplates: async (): Promise<WorkflowTemplate[]> => {
    const response: AxiosResponse<WorkflowTemplate[]> = await api.get("/workflows/templates");
    return response.data;
  },

  runWorkflow: async (
    templateName: string,
    productImage?: File,
    modelImage?: File,
    productId?: number
  ): Promise<{ jobId: number; status: string; message: string }> => {
    const formData = new FormData();
    formData.append("templateName", templateName);
    if (productImage) formData.append("productImage", productImage);
    if (modelImage) formData.append("modelImage", modelImage);
    // Fix #2: dùng kiểm tra rõ ràng thay vì falsy check,
    // tránh bỏ qua productId = 0 (giá trị hợp lệ trong nhiều hệ thống)
    if (productId !== undefined && productId !== null) {
      formData.append("productId", String(productId));
    }

    // Fix #3: không set Content-Type thủ công.
    // Khi gửi FormData, browser/Axios tự động set multipart/form-data
    // kèm boundary chính xác. Nếu set undefined hoặc override thủ công
    // sẽ thiếu boundary → server không parse được multipart body.
    const response = await api.post("/workflows/run", formData);
    return response.data;
  },

  // Fix #5: thêm param `status` để hỗ trợ server-side filter,
  // tránh load toàn bộ records rồi filter phía client
  getJobs: async (
    page = 0,
    size = 10,
    status?: string
  ): Promise<PageResponse<WorkflowJob>> => {
    const statusParam = status && status !== "ALL" ? `&status=${status}` : "";
    const response: AxiosResponse<PageResponse<WorkflowJob>> = await api.get(
      `/workflows/jobs?page=${page}&size=${size}&sort=createdAt,desc${statusParam}`
    );
    return response.data;
  },

  getJob: async (jobId: number): Promise<WorkflowJob> => {
    const response: AxiosResponse<WorkflowJob> = await api.get(`/workflows/jobs/${jobId}`);
    return response.data;
  },

  cancelJob: async (jobId: number): Promise<void> => {
    await api.delete(`/workflows/jobs/${jobId}`);
  },

  getServerStatus: async (): Promise<{ comfyuiAvailable: boolean; message: string }> => {
    const response = await api.get("/workflows/status");
    return response.data;
  },
};

export default workflowService;
