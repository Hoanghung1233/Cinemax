import { Order } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export class OrderRepository {
  static async getOrders(): Promise<Order[]> {
    const response = await fetch(`${baseUrl}/api/Order`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getById(id: number): Promise<Order> {
    const response = await fetch(`${baseUrl}/api/Order/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getByUser(id: string): Promise<Order[]> {
    const response = await fetch(`${baseUrl}/api/Order/User/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getDetail(id: number): Promise<unknown> {
    const response = await fetch(`${baseUrl}/api/Order/Detail/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async add(obj: Order): Promise<Order> {
    const response = await fetch(`${baseUrl}/api/Order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) throw new Error("Add failed");
    return response.json();
  }

  static async edit(obj: Order): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Order`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) throw new Error("Update failed");
  }

  static async updateStatus(id: number, status: string): Promise<void> {
    const query = new URLSearchParams({ status });
    const response = await fetch(
      `${baseUrl}/api/Order/UpdateStatus/${id}?${query.toString()}`,
      { method: "PUT" },
    );
    if (!response.ok) throw new Error("Update status failed");
  }

  static async cancel(id: number): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Order/Cancel/${id}`, {
      method: "PUT",
    });
    if (!response.ok) throw new Error("Cancel failed");
  }

  static async delete(id: number): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Order/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Delete failed");
  }
}
