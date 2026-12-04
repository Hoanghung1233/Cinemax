import { Voucher } from "@/types";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export class VoucherRepository {
  static async getVouchers(): Promise<Voucher[]> {
    const response = await fetch(`${baseUrl}/api/Voucher`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getById(id: number): Promise<Voucher> {
    const response = await fetch(`${baseUrl}/api/Voucher/${id}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async getByCode(code: string): Promise<Voucher> {
    const response = await fetch(
      `${baseUrl}/api/Voucher/Code/${encodeURIComponent(code)}`,
      { headers: { "Content-Type": "application/json" }, cache: "no-store" },
    );
    if (!response.ok) throw new Error("Not found data");
    return response.json();
  }

  static async add(obj: Voucher): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Voucher`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) throw new Error("Add failed");
  }

  static async edit(obj: Voucher): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Voucher`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obj),
    });
    if (!response.ok) throw new Error("Update failed");
  }

  static async delete(id: number): Promise<void> {
    const response = await fetch(`${baseUrl}/api/Voucher/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Delete failed");
  }

  static async check(code: string, total: number): Promise<Voucher | null> {
    const query = new URLSearchParams({ code, total: String(total) });
    const response = await fetch(
      `${baseUrl}/api/Voucher/Check?${query.toString()}`,
      { headers: { "Content-Type": "application/json" }, cache: "no-store" },
    );
    if (!response.ok) throw new Error("Check voucher failed");
    return response.json();
  }

  static async getDiscount(code: string, total: number): Promise<number> {
    const query = new URLSearchParams({ code, total: String(total) });
    const response = await fetch(
      `${baseUrl}/api/Voucher/Discount?${query.toString()}`,
      { headers: { "Content-Type": "application/json" }, cache: "no-store" },
    );
    if (!response.ok) throw new Error("Get discount failed");
    return response.json();
  }
}
