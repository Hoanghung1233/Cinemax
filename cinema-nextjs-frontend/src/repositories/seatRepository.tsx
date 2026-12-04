import type { Seat } from "@/types/";

export class SeatRepository {
  static async getSeats(): Promise<Seat[]> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/seat`,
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
  static async getById(id: number): Promise<Seat> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/seat/${id}`,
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
  static async add(obj: Seat): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/seat/`,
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
  static async edit(obj: Seat): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/seat/`,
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
      `${process.env.NEXT_PUBLIC_API_URL}/api/seat/${id}`,
      {
        method: "DELETE",
      },
    );
    if (!response.ok) {
      throw Error("Delete failed");
    }
  }
}
