import { Tickets } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export class TicketRepository {
  static async getTickets(): Promise<Tickets[]> {
    const response = await fetch(`${baseUrl}/api/Ticket`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getById(id: number): Promise<Tickets> {
    const response = await fetch(`${baseUrl}/api/Ticket/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getByOrder(orderId: number): Promise<Tickets[]> {
    const response = await fetch(`${baseUrl}/api/Ticket/Order/${orderId}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getByQRCode(qrCode: string): Promise<Tickets> {
    const response = await fetch(
      `${baseUrl}/api/Ticket/QRCode/${encodeURIComponent(qrCode)}`,
      { headers: { "Content-Type": "application/json" }, cache: "no-store" },
    );
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async checkIn(qrCode: string): Promise<void> {
    const query = new URLSearchParams({ qrCode });
    const response = await fetch(
      `${baseUrl}/api/Ticket/CheckIn?${query.toString()}`,
      { method: "PUT" },
    );
    if (!response.ok) throw new Error("Check-in failed");
  }
}
