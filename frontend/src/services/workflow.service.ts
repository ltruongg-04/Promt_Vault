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
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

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
    if (productId) formData.append("productId", String(productId));

    const response = await api.post("/workflows/run", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  getJobs: async (page = 0, size = 10): Promise<PageResponse<WorkflowJob>> => {
    const response: AxiosResponse<PageResponse<WorkflowJob>> = await api.get(
      `/workflows/jobs?page=${page}&size=${size}&sort=createdAt,desc`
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
