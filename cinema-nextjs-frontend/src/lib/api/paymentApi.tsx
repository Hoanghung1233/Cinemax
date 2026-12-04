import { Payment } from "@/types";
import api from "../axios";

export const paymentApi = {
  getAll: () => api.get<Payment[]>("/Payment"),
  getById: (id: number) => api.get<Payment>(`/Payment/${id}`),
  getByOrder: (orderId: number) =>
    api.get<Payment[]>(`/Payment/Order/${orderId}`),
  getByTransaction: (transactionId: string) =>
    api.get<Payment>(`/Payment/Transaction/${encodeURIComponent(transactionId)}`),
  create: (data: Payment) => api.post<Payment>("/Payment", data),
  update: (data: Payment) => api.put<Payment>("/Payment", data),
  delete: (id: number) => api.delete(`/Payment/${id}`),
  updateStatus: (id: number, status: string) =>
    api.put(`/Payment/Status/${id}`, null, { params: { status } }),
  confirm: (id: number, transactionId: string) =>
    api.put(`/Payment/Confirm/${id}`, null, { params: { transactionId } }),
};
