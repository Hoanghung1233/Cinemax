import { Tickets } from "@/types";
import api from "../axios";

export const ticketApi = {
  getAll: () => api.get<Tickets[]>("/Ticket"),
  getById: (id: number) => api.get<Tickets>(`/Ticket/${id}`),
  getByOrder: (orderId: number) =>
    api.get<Tickets[]>(`/Ticket/Order/${orderId}`),
  getByQRCode: (qrCode: string) =>
    api.get<Tickets>(`/Ticket/QRCode/${encodeURIComponent(qrCode)}`),
  checkIn: (qrCode: string) =>
    api.put("/Ticket/CheckIn", null, { params: { qrCode } }),
};
