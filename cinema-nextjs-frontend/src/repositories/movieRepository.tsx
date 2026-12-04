import { Movie } from "@/types";

export class MovieRepository {
  static async getMovies(): Promise<Movie[]> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/movie`,
      {
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new Error("Not found data");
    }
    return response.json();
  }
  static async getById(id: number): Promise<Movie> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/movie/${id}`,
      {
        headers: {
          "Content-type": "application/json",
        },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw Error("Not found data");
    }
    return response.json();
  }
  static async add(obj: Movie): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/movie/`,
      {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(obj),
      },
    );
    if (!response.ok) {
      throw Error("Add failed");
    }
  }
  static async edit(obj: Movie): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/movie/`,
      {
        method: "PUT",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(obj),
      },
    );
    if (!response.ok) {
      throw Error("Update failed");
    }
  }
  static async delete(id: number): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/movie/${id}`,
      {
        method: "DELETE",
      },
    );
    if (!response.ok) {
      throw Error("Delete failed");
    }
  }
}
