import { ShowtimeSeat } from "@/types";
import api from "../axios";

export const showtimeSeatApi = {
  getAll: () => api.get<ShowtimeSeat[]>("/ShowtimeSeat"),
  getById: (id: number) => api.get<ShowtimeSeat>(`/ShowtimeSeat/${id}`),
  getByShowtime: (id: number) =>
    api.get<ShowtimeSeat[]>(`/ShowtimeSeat/Showtime/${id}`),
  addRange: (data: ShowtimeSeat[]) =>
    api.post("/ShowtimeSeat/AddRange", data),
  lock: (id: number, orderId: number) =>
    api.put(`/ShowtimeSeat/Lock/${id}`, null, { params: { orderId } }),
  unlock: (id: number, orderId: number) =>
    api.put(`/ShowtimeSeat/Unlock/${id}`, null, { params: { orderId } }),
  book: (id: number, orderId: number) =>
    api.put(`/ShowtimeSeat/Book/${id}`, null, { params: { orderId } }),
  releaseExpired: () => api.put("/ShowtimeSeat/ReleaseExpired"),
};
