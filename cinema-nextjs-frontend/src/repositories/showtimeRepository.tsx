import { Showtime } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export class ShowtimeRepository {
  static async getShowtimes(): Promise<Showtime[]> {
    const response = await fetch(`${baseUrl}/api/Showtime`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getById(id: number): Promise<Showtime | null> {
    const response = await fetch(`${baseUrl}/api/Showtime/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Get Showtime failed: ${response.status} - ${errorText}`);
    }
    return response.json();
  }

  static async add(obj: Showtime): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Showtime`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) throw new Error("Add failed");
  }

  static async edit(obj: Showtime): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Showtime`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) throw new Error("Update failed");
  }

  static async delete(id: number): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Showtime/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Delete failed");
  }

  static async checkRoomAvailability(
    params: Record<string, string | number>,
  ): Promise<unknown> {
    const query = new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)]),
    );
    const response = await fetch(
      `${baseUrl}/api/Showtime/CheckRoomAvailability?${query.toString()}`,
      { headers: { "Content-Type": "application/json" }, cache: "no-store" },
    );
    if (!response.ok) throw new Error("Check room availability failed");
    return response.json();
  }
}
