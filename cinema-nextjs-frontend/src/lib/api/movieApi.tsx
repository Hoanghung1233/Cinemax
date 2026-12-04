import { Movie } from "@/types";
import api from "../axios";

export const movieAip = {
  getAll: () => {
    return api.get<Movie[]>("@/movie");
  },
  getById: (id: number) => {
    return api.get<Movie>(`@/movie/${id}`);
  },
  create: (data: Movie) => {
    return api.post<Movie>("@/movie", data);
  },
  update: (data: Movie) => {
    return api.put<Movie>("@/movie", data);
  },
  delete: (id: number) => {
    return api.delete(`@/movie/${id}`);
  },
};
