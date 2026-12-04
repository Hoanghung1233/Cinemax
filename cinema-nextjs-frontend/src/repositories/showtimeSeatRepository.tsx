import { ShowtimeSeat } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export class ShowtimeSeatRepository {
  static async getShowtimeSeats(): Promise<ShowtimeSeat[]> {
    const response = await fetch(`${baseUrl}/api/ShowtimeSeat`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getById(id: number): Promise<ShowtimeSeat> {
    const response = await fetch(`${baseUrl}/api/ShowtimeSeat/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getByShowtime(id: number): Promise<ShowtimeSeat[]> {
    const response = await fetch(`${baseUrl}/api/ShowtimeSeat/Showtime/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async addRange(obj: ShowtimeSeat[]): Promise<void> {
    const response = await fetch(`${baseUrl}/api/ShowtimeSeat/AddRange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) throw new Error("Add range failed");
  }

  static async lock(id: number, orderId: number): Promise<number> {
    const query = new URLSearchParams({
      orderId: String(orderId),
    });
    const response = await fetch(
      `${baseUrl}/api/ShowtimeSeat/Lock/${id}?${query.toString()}`,
      { method: "PUT" },
    );
    if (!response.ok) {
      throw new Error("Lock seat failed");
    }
    const result: number = await response.json();
    return result;
  }

  static async unlock(id: number, orderId: number): Promise<number> {
    const query = new URLSearchParams({
      orderId: String(orderId),
    });
    const response = await fetch(
      `${baseUrl}/api/ShowtimeSeat/Unlock/${id}?${query.toString()}`,
      { method: "PUT" },
    );
    if (!response.ok) {
      throw new Error("Unlock seat failed");
    }
    const result: number = await response.json();
    return result;
  }

  static async book(id: number, orderId: number): Promise<number> {
    const query = new URLSearchParams({
      orderId: String(orderId),
    });
    const response = await fetch(
      `${baseUrl}/api/ShowtimeSeat/Book/${id}?${query.toString()}`,
      { method: "PUT" },
    );
    if (!response.ok) {
      throw new Error("Book seat failed");
    }
    const result: number = await response.json();
    return result;
  }

  static async releaseExpired(): Promise<number> {
    const response = await fetch(`${baseUrl}/api/ShowtimeSeat/ReleaseExpired`, {
      method: "PUT",
    });
    if (!response.ok) {
      throw new Error("Release expired seats failed");
    }
    const result: number = await response.json();
    return result;
  }
}
