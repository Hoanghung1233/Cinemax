import { Ticket } from "@/types";
import api from "../axios";

export const ticketApi = {
  getAll: () => api.get<Ticket[]>("/Ticket"),
  getById: (id: number) => api.get<Ticket>(`/Ticket/${id}`),
  getByOrder: (orderId: number) =>
    api.get<Ticket[]>(`/Ticket/Order/${orderId}`),
  getByQRCode: (qrCode: string) =>
    api.get<Ticket>(`/Ticket/QRCode/${encodeURIComponent(qrCode)}`),
  checkIn: (qrCode: string) =>
    api.put("/Ticket/CheckIn", null, { params: { qrCode } }),
};
