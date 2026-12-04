import api from "../axios";
import type { Theater } from "@/types";
export const theaterApi = {
  // GET: Lấy danh sách rạp
  getAll: () => {
    return api.get<Theater[]>("/theater");
  },

  // GET: Lấy rạp theo ID
  getById: (id: number) => {
    return api.get<Theater>(`/theater/${id}`);
  },

  // POST: Thêm rạp
  create: (data: Theater) => {
    return api.post("/theater", data);
  },

  // PUT: Cập nhật rạp
  update: (data: Theater) => {
    return api.put("/theater", data);
  },

  // DELETE: Xóa rạp theo ID
  delete: (id: number) => {
    return api.delete(`/theater/${id}`);
  },
};

export default theaterApi;
