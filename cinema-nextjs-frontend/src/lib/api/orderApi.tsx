import { Order } from "@/types";
import api from "../axios";

export const orderApi = {
  getAll: () => api.get<Order[]>("/Order"),
  getById: (id: number) => api.get<Order>(`/Order/${id}`),
  getByUser: (id: number) => api.get<Order[]>(`/Order/User/${id}`),
  getDetail: (id: number) => api.get<unknown>(`/Order/Detail/${id}`),
  create: (data: Order) => api.post<Order>("/Order", data),
  update: (data: Order) => api.put<Order>("/Order", data),
  updateStatus: (id: number, status: string) =>
    api.put(`/Order/UpdateStatus/${id}`, null, { params: { status } }),
  cancel: (id: number) => api.put(`/Order/Cancel/${id}`),
  delete: (id: number) => api.delete(`/Order/${id}`),
};
