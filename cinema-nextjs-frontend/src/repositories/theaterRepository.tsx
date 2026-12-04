import type { Theater } from "@/types/theater";

export class TheaterRepository {
  static async getTheaters(): Promise<Theater[]> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/theater`,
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
  static async getById(id: number): Promise<Theater> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/theater/${id}`,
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
  static async add(obj: Theater): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/theater/`,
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
  static async edit(obj: Theater): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/theater/`,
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
      `${process.env.NEXT_PUBLIC_API_URL}/api/theater/${id}`,
      {
        method: "DELETE",
      },
    );
    if (!response.ok) {
      throw Error("Delete failed");
    }
  }
}
