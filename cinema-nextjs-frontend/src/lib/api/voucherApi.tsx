import { Voucher } from "@/types";
import api from "../axios";

export const voucherApi = {
  getAll: () => api.get<Voucher[]>("/Voucher"),
  getById: (id: number) => api.get<Voucher>(`/Voucher/${id}`),
  getByCode: (code: string) =>
    api.get<Voucher>(`/Voucher/Code/${encodeURIComponent(code)}`),
  create: (data: Voucher) => api.post<Voucher>("/Voucher", data),
  update: (data: Voucher) => api.put<Voucher>("/Voucher", data),
  delete: (id: number) => api.delete(`/Voucher/${id}`),
  check: (code: string, total: number) =>
    api.get<Voucher | null>("/Voucher/Check", { params: { code, total } }),
  getDiscount: (code: string, total: number) =>
    api.get<number>("/Voucher/Discount", { params: { code, total } }),
};
