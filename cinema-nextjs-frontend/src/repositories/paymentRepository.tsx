import { Payment } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export class PaymentRepository {
  static async getPayments(): Promise<Payment[]> {
    const response = await fetch(`${baseUrl}/api/Payment`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getById(id: number): Promise<Payment> {
    const response = await fetch(`${baseUrl}/api/Payment/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getByOrder(orderId: number): Promise<Payment[]> {
    const response = await fetch(`${baseUrl}/api/Payment/Order/${orderId}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getByTransaction(transactionId: string): Promise<Payment> {
    const response = await fetch(
      `${baseUrl}/api/Payment/Transaction/${encodeURIComponent(transactionId)}`,
      { headers: { "Content-Type": "application/json" }, cache: "no-store" },
    );
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async add(obj: Payment): Promise<Payment> {
    const response = await fetch(`${baseUrl}/api/Payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) {
      throw new Error("Add payment failed");
    }
    return response.json();
  }

  static async edit(obj: Payment): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Payment`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) throw new Error("Update failed");
  }

  static async delete(id: number): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Payment/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Delete failed");
  }

  // Chỉ gọi từ luồng quản trị/backend đáng tin cậy; không cho khách tự xác nhận thanh toán.
  static async updateStatus(id: number, status: string): Promise<void> {
    const query = new URLSearchParams({ status });
    const response = await fetch(
      `${baseUrl}/api/Payment/Status/${id}?${query.toString()}`,
      { method: "PUT" },
    );
    if (!response.ok) throw new Error("Update status failed");
  }

  // Chỉ gọi sau khi Backend đã xác minh callback/webhook của cổng thanh toán.
  static async confirm(id: number, transactionId: string): Promise<void> {
    const query = new URLSearchParams({ transactionId });
    const response = await fetch(
      `${baseUrl}/api/Payment/Confirm/${id}?${query.toString()}`,
      { method: "PUT" },
    );
    if (!response.ok) throw new Error("Confirm payment failed");
  }
}
