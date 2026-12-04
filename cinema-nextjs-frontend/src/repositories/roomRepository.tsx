import { Room } from "@/types";

export class RoomRepository {
  static async getRooms(): Promise<Room[]> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/room`,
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
  static async getById(id: number): Promise<Room> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/room/${id}`,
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
  static async add(obj: Room): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/room/`,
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
  static async edit(obj: Room): Promise<void> {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/room/`,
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
      `${process.env.NEXT_PUBLIC_API_URL}/api/room/${id}`,
      {
        method: "DELETE",
      },
    );
    if (!response.ok) {
      throw Error("Delete failed");
    }
  }
}
