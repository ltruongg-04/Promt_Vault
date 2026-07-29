import api from "./api";
import type { AxiosResponse } from "axios";

export interface PaymentUrlResponse {
  paymentUrl: string;
}

const paymentService = {
  createVnPayPayment: async (orderId: number): Promise<string> => {
    const response: AxiosResponse<PaymentUrlResponse> = await api.post(
      "/payments/vnpay/create",
      { orderId }
    );
    return response.data.paymentUrl;
  },

  checkVnPayCallback: async (queryString: string): Promise<{
    success: boolean;
    responseCode: string;
    orderCode: string;
    message: string;
  }> => {
    const response = await api.get(`/payments/vnpay/callback?${queryString}`);
    return response.data;
  },
};

export default paymentService;
