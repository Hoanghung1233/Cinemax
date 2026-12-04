import api from "../axios";
import type { Seat } from "@/types";
export const SeatApi = {
  // GET: Lấy danh sách rạp
  getAll: () => {
    return api.get<Seat[]>("/seat");
  },

  // GET: Lấy rạp theo ID
  getById: (id: number) => {
    return api.get<Seat>(`/seat/${id}`);
  },

  // POST: Thêm rạp
  create: (data: Seat) => {
    return api.post("/seat", data);
  },

  // PUT: Cập nhật rạp
  update: (data: Seat) => {
    return api.put("/seat", data);
  },

  // DELETE: Xóa rạp theo ID
  delete: (id: number) => {
    return api.delete(`/seat/${id}`);
  },
};

export default SeatApi;
