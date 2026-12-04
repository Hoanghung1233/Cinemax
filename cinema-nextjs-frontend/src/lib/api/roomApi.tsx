import { Room } from "@/types/room";
import api from "../axios";

export const roomApi = {
  getAll: () => {
    return api.get<Room[]>("@/room");
  },
  getById: (id: number) => {
    return api.get<Room>(`@/room/${id}`);
  },
  create: (data: Room) => {
    return api.post<Room>("@/room", data);
  },
  update: (data: Room) => {
    return api.put<Room>("@/room", data);
  },
  delete: (id: number) => {
    return api.delete(`@/room/${id}`);
  },
};
