import { Showtime } from "@/types";
import api from "../axios";

export const showtimeApi = {
  getAll: () => api.get<Showtime[]>("/Showtime"),
  getById: (id: number) => api.get<Showtime>(`/Showtime/${id}`),
  create: (data: Showtime) => api.post<Showtime>("/Showtime", data),
  update: (data: Showtime) => api.put<Showtime>("/Showtime", data),
  delete: (id: number) => api.delete(`/Showtime/${id}`),

  // Truyền các tham số đúng với chữ ký action CheckRoomAvailability ở Backend.
  checkRoomAvailability: (params: Record<string, string | number>) =>
    api.get("/Showtime/CheckRoomAvailability", { params }),
};
